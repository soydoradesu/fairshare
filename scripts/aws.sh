#!/usr/bin/env bash
set -euo pipefail
export AWS_PAGER=''
profile="${FAIRSHARE_AWS_PROFILE:-academy}"
academy(){
  if [[ "$profile" == default ]]; then
    aws --region us-east-1 "$@"
  else
    aws --profile "$profile" --region us-east-1 "$@"
  fi
}
cf(){ academy cloudformation "$@"; }
output(){ cf describe-stacks --stack-name fairshare --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue | [0]" --output text; }
deploy(){ cf deploy --stack-name fairshare --template-file infra/stack.yml --no-fail-on-empty-changeset "$@"; }
academy sts get-caller-identity >/dev/null
case "${1:-check}" in
 check) cf validate-template --template-body file://infra/stack.yml >/dev/null; echo 'STS dan template OK';;
 deploy)
   echo 'fairshare us-east-1: HTTPS publik, Lambda LabRole, HTTP API, DynamoDB, log 3 hari, paket S3 privat. Ada biaya penggunaan.'
   test "${BUDGET_CHECKED:-}" = yes || { echo 'Periksa saldo lab lalu set BUDGET_CHECKED=yes'; exit 1; }
   npm run lint && npm run typecheck && npm test || exit 1
   npm run bundle
   cf validate-template --template-body file://infra/stack.yml >/dev/null
   if ! bucket=$(output PackageBucket 2>.private/stack.err); then
     grep -q 'does not exist' .private/stack.err || exit 1
     deploy
     bucket=$(output PackageBucket)
   fi
   [[ "$bucket" == fairshare-packages-* ]] || exit 1
   if command -v sha256sum >/dev/null 2>&1; then
     checksum=$(sha256sum .private/lambda.zip | cut -d' ' -f1)
   else
     checksum=$(shasum -a 256 .private/lambda.zip | cut -d' ' -f1)
   fi
   key="lambda/$checksum.zip"
   academy s3 cp .private/lambda.zip "s3://$bucket/$key" --only-show-errors
   deploy --parameter-overrides "Artifact=$key"
   url=$(output Url)
   echo "$url"
   node scripts/smoke.mjs "$url"
   ;;
 logs) academy logs filter-log-events --log-group-name /aws/lambda/fairshare --limit 10 --query 'events[].timestamp';;
 cleanup)
   test "${2:-}" = HAPUS-fairshare || { echo 'Data workspace, log dan paket akan hilang. Konfirmasikan HAPUS-fairshare.'; exit 1; }
   bucket=$(output PackageBucket)
   [[ "$bucket" == fairshare-packages-* ]] || exit 1
   academy s3 rm "s3://$bucket/lambda/" --recursive --only-show-errors
   cf delete-stack --stack-name fairshare
   cf wait stack-delete-complete --stack-name fairshare;;
 *) exit 2;;
esac
