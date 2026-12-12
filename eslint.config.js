import ts from 'typescript-eslint'
export default [{ ignores:['dist/**','.history.git/**','node_modules/**'] }, ...ts.configs.recommended]
