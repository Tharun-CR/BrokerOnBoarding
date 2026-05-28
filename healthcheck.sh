#!/usr/bin/env bash
BASE="http://localhost:5001"

# ── Get tokens ──────────────────────────────────────────────
echo "Logging in all users..."
ADMIN=$(curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@broker.com\",\"password\":\"Admin@1234\"}" | python -c "import sys,json; print(json.load(sys.stdin)['token'])")
OPS=$(curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
  -d "{\"email\":\"ops@broker.com\",\"password\":\"Ops@1234\"}" | python -c "import sys,json; print(json.load(sys.stdin)['token'])")
COMPLIANCE=$(curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
  -d "{\"email\":\"compliance@broker.com\",\"password\":\"Comply@1234\"}" | python -c "import sys,json; print(json.load(sys.stdin)['token'])")
AGENT=$(curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
  -d "{\"email\":\"agent@broker.com\",\"password\":\"Agent@1234\"}" | python -c "import sys,json; print(json.load(sys.stdin)['token'])")
APPLICANT=$(curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
  -d "{\"email\":\"applicant@broker.com\",\"password\":\"Apply@1234\"}" | python -c "import sys,json; print(json.load(sys.stdin)['token'])")

PASS=0
FAIL=0

check() {
  local label="$1"
  local got="$2"
  local expected="$3"
  if [ "$got" = "$expected" ]; then
    echo "  [PASS] $label [$got]"
    PASS=$((PASS+1))
  else
    echo "  [FAIL] $label  got=$got  expected=$expected"
    FAIL=$((FAIL+1))
  fi
}

# ── MODULE 1: AUTH ───────────────────────────────────────────
echo ""
echo "===== MODULE 1: AUTH ====="
check "Admin login"      "$(curl -s -o /dev/null -w '%{http_code}' -X POST $BASE/api/auth/login -H 'Content-Type: application/json' -d '{\"email\":\"admin@broker.com\",\"password\":\"Admin@1234\"}')" "200"
check "Ops login"        "$(curl -s -o /dev/null -w '%{http_code}' -X POST $BASE/api/auth/login -H 'Content-Type: application/json' -d '{\"email\":\"ops@broker.com\",\"password\":\"Ops@1234\"}')" "200"
check "Compliance login" "$(curl -s -o /dev/null -w '%{http_code}' -X POST $BASE/api/auth/login -H 'Content-Type: application/json' -d '{\"email\":\"compliance@broker.com\",\"password\":\"Comply@1234\"}')" "200"
check "Agent login"      "$(curl -s -o /dev/null -w '%{http_code}' -X POST $BASE/api/auth/login -H 'Content-Type: application/json' -d '{\"email\":\"agent@broker.com\",\"password\":\"Agent@1234\"}')" "200"
check "Applicant login"  "$(curl -s -o /dev/null -w '%{http_code}' -X POST $BASE/api/auth/login -H 'Content-Type: application/json' -d '{\"email\":\"applicant@broker.com\",\"password\":\"Apply@1234\"}')" "200"
check "Bad password 401" "$(curl -s -o /dev/null -w '%{http_code}' -X POST $BASE/api/auth/login -H 'Content-Type: application/json' -d '{\"email\":\"admin@broker.com\",\"password\":\"wrong\"}')" "401"

# ── RBAC ─────────────────────────────────────────────────────
echo ""
echo "===== RBAC ENFORCEMENT ====="
check "No token -> 403"                    "$(curl -s -o /dev/null -w '%{http_code}' $BASE/api/applications/status/DRAFT)" "403"
check "Applicant blocked from AML"         "$(curl -s -o /dev/null -w '%{http_code}' $BASE/api/aml/checks/application/x -H "Authorization: Bearer $APPLICANT")" "403"
check "Agent blocked from AML"             "$(curl -s -o /dev/null -w '%{http_code}' $BASE/api/aml/checks/application/x -H "Authorization: Bearer $AGENT")" "403"
check "Applicant blocked from /api/applications" "$(curl -s -o /dev/null -w '%{http_code}' $BASE/api/applications/status/DRAFT -H "Authorization: Bearer $APPLICANT")" "403"
check "Compliance can access AML"          "$(curl -s -o /dev/null -w '%{http_code}' $BASE/api/aml/checks/application/x -H "Authorization: Bearer $COMPLIANCE")" "200"

# ── MODULE 2: INTAKE ─────────────────────────────────────────
echo ""
echo "===== MODULE 2: INTAKE (Prospect + Application) ====="
PROSPECT_RESP=$(curl -s -X POST "$BASE/api/intake/prospect?applicantType=INDIVIDUAL" \
  -H "Authorization: Bearer $AGENT" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Health Check User\",\"email\":\"hc$(date +%s)@test.com\",\"phone\":\"9000000001\",\"channel\":\"DIRECT\"}")
APP_ID=$(echo $PROSPECT_RESP | python -c "import sys,json; d=json.load(sys.stdin); print(d.get('applicationId','MISSING'))" 2>/dev/null)
PROSPECT_ID=$(echo $PROSPECT_RESP | python -c "import sys,json; d=json.load(sys.stdin); print(d.get('prospectId','MISSING'))" 2>/dev/null)
check "Create Prospect+Application" "$(echo $PROSPECT_RESP | python -c "import sys,json; d=json.load(sys.stdin); print('201' if 'applicationId' in d else '500')" 2>/dev/null)" "201"
echo "         APP_ID=$APP_ID"
check "Get application by ID"       "$(curl -s -o /dev/null -w '%{http_code}' $BASE/api/applications/$APP_ID -H "Authorization: Bearer $AGENT")" "200"
check "Get applications by status"  "$(curl -s -o /dev/null -w '%{http_code}' $BASE/api/applications/status/DRAFT -H "Authorization: Bearer $AGENT")" "200"
check "Get apps by prospect ID"     "$(curl -s -o /dev/null -w '%{http_code}' $BASE/api/applications/prospect/$PROSPECT_ID -H "Authorization: Bearer $AGENT")" "200"

# ── MODULE 3: KYC ────────────────────────────────────────────
echo ""
echo "===== MODULE 3: KYC ====="
check "Init KYC" "$(curl -s -o /dev/null -w '%{http_code}' -X POST $BASE/api/kyc/$APP_ID/init \
  -H "Authorization: Bearer $OPS" -H "Content-Type: application/json" \
  -d "{\"applicationId\":\"$APP_ID\",\"kycMode\":\"DIGILOCKER\"}")" "200"
check "Get KYC record" "$(curl -s -o /dev/null -w '%{http_code}' $BASE/api/kyc/$APP_ID -H "Authorization: Bearer $OPS")" "200"

DL_RESP=$(curl -s -X POST $BASE/api/kyc/digilocker/request \
  -H "Authorization: Bearer $APPLICANT" -H "Content-Type: application/json" \
  -d "{\"applicationId\":\"$APP_ID\",\"purpose\":\"KYC Verification\"}")
REQUEST_ID=$(echo $DL_RESP | python -c "import sys,json; d=json.load(sys.stdin); print(d.get('requestId','MISSING'))" 2>/dev/null)
check "DigiLocker create request" "$(echo $DL_RESP | python -c "import sys,json; d=json.load(sys.stdin); print('200' if 'requestId' in d else '500')" 2>/dev/null)" "200"
echo "         REQUEST_ID=$REQUEST_ID"

SIM_CODE=$(curl -s -o /dev/null -w '%{http_code}' "$BASE/api/kyc/digilocker/simulate-auth?requestId=$REQUEST_ID&applicationId=$APP_ID")
check "DigiLocker simulate-auth" "$SIM_CODE" "200"

DL_STATUS=$(curl -s $BASE/api/kyc/digilocker/request/$REQUEST_ID/status -H "Authorization: Bearer $APPLICANT")
DL_STATUS_VAL=$(echo $DL_STATUS | python -c "import sys,json; print(json.load(sys.stdin).get('status','?'))" 2>/dev/null)
check "DigiLocker status=AUTHORIZED" "$DL_STATUS_VAL" "AUTHORIZED"

# ── MODULE 4: AML ─────────────────────────────────────────────
echo ""
echo "===== MODULE 4: AML ====="
AML_RESP=$(curl -s -X POST $BASE/api/aml/checks \
  -H "Authorization: Bearer $COMPLIANCE" -H "Content-Type: application/json" \
  -d "{\"applicationId\":\"$APP_ID\",\"checkType\":\"SANCTIONS\",\"result\":\"CLEAR\",\"remarks\":\"No match\"}")
AML_ID=$(echo $AML_RESP | python -c "import sys,json; d=json.load(sys.stdin); print(d.get('id','MISSING'))" 2>/dev/null)
check "Create AML check"        "$(echo $AML_RESP | python -c "import sys,json; d=json.load(sys.stdin); print('200' if 'id' in d else '500')" 2>/dev/null)" "200"
check "Get AML by application"  "$(curl -s -o /dev/null -w '%{http_code}' $BASE/api/aml/checks/application/$APP_ID -H "Authorization: Bearer $COMPLIANCE")" "200"
ESC_RESP=$(curl -s -X POST $BASE/api/aml/escalations \
  -H "Authorization: Bearer $COMPLIANCE" -H "Content-Type: application/json" \
  -d "{\"applicationId\":\"$APP_ID\",\"severity\":\"HIGH\",\"reason\":\"PEP match\",\"assignedTo\":\"compliance@broker.com\"}")
check "Create AML escalation"   "$(echo $ESC_RESP | python -c "import sys,json; d=json.load(sys.stdin); print('200' if 'id' in d else '500')" 2>/dev/null)" "200"

# ── MODULE 7: AGREEMENTS ─────────────────────────────────────
echo ""
echo "===== MODULE 7: AGREEMENTS ====="
AGR_RESP=$(curl -s -X POST $BASE/api/agreements \
  -H "Authorization: Bearer $APPLICANT" -H "Content-Type: application/json" \
  -d "{\"applicationId\":\"$APP_ID\",\"agreementType\":\"ACCOUNT_OPENING\",\"version\":\"1.0\"}")
AGR_ID=$(echo $AGR_RESP | python -c "import sys,json; d=json.load(sys.stdin); print(d.get('agreementId','MISSING'))" 2>/dev/null)
check "Create agreement"        "$(echo $AGR_RESP | python -c "import sys,json; d=json.load(sys.stdin); print('200' if 'agreementId' in d else '500')" 2>/dev/null)" "200"
check "Get agreements by app"   "$(curl -s -o /dev/null -w '%{http_code}' $BASE/api/agreements/application/$APP_ID -H "Authorization: Bearer $APPLICANT")" "200"

# ── MODULE 8: REVIEW TASKS & APPROVALS ───────────────────────
echo ""
echo "===== MODULE 8: REVIEW TASKS & APPROVALS ====="
TASK_RESP=$(curl -s -X POST $BASE/api/review-tasks \
  -H "Authorization: Bearer $OPS" -H "Content-Type: application/json" \
  -d "{\"applicationId\":\"$APP_ID\",\"taskType\":\"KYC_REVIEW\",\"assignedTo\":\"ops@broker.com\",\"priority\":\"HIGH\"}")
TASK_ID=$(echo $TASK_RESP | python -c "import sys,json; d=json.load(sys.stdin); print(d.get('taskId','MISSING'))" 2>/dev/null)
check "Create review task"      "$(echo $TASK_RESP | python -c "import sys,json; d=json.load(sys.stdin); print('200' if 'taskId' in d else '500')" 2>/dev/null)" "200"
check "Get tasks by app"        "$(curl -s -o /dev/null -w '%{http_code}' $BASE/api/review-tasks/application/$APP_ID -H "Authorization: Bearer $OPS")" "200"
check "Complete task"           "$(curl -s -o /dev/null -w '%{http_code}' -X POST $BASE/api/review-tasks/$TASK_ID/complete \
  -H "Authorization: Bearer $OPS" -H "Content-Type: application/json" \
  -d "{\"resolution\":\"APPROVED\",\"remarks\":\"Verified\"}")" "200"
APR_RESP=$(curl -s -X POST $BASE/api/applications/$APP_ID/approvals \
  -H "Authorization: Bearer $OPS" -H "Content-Type: application/json" \
  -d "{\"approverEmail\":\"ops@broker.com\",\"approvalLevel\":\"L1\",\"comments\":\"Passed\"}")
check "Create approval"         "$(echo $APR_RESP | python -c "import sys,json; d=json.load(sys.stdin); print('200' if 'approvalId' in d else '500')" 2>/dev/null)" "200"

# ── MODULE 9: BACK-OFFICE ─────────────────────────────────────
echo ""
echo "===== MODULE 9: BACK-OFFICE & DEPOSITORY ====="
check "Create back-office export" "$(curl -s -o /dev/null -w '%{http_code}' -X POST $BASE/api/v1/backoffice-exports \
  -H "Authorization: Bearer $OPS" -H "Content-Type: application/json" \
  -d "{\"applicationId\":\"$APP_ID\",\"exportType\":\"CDSL\",\"exportedBy\":\"ops@broker.com\"}")" "200"
check "Create depository ref"     "$(curl -s -o /dev/null -w '%{http_code}' -X POST $BASE/api/v1/depository-refs \
  -H "Authorization: Bearer $OPS" -H "Content-Type: application/json" \
  -d "{\"applicationId\":\"$APP_ID\",\"depository\":\"CDSL\",\"dpId\":\"12345678\",\"clientId\":\"9876543\"}")" "200"

# ── MODULE 10: REPORTS ────────────────────────────────────────
echo ""
echo "===== MODULE 10: REPORTS ====="
RPT_RESP=$(curl -s -X POST $BASE/api/v1/reports \
  -H "Authorization: Bearer $ADMIN" -H "Content-Type: application/json" \
  -d "{\"title\":\"Health Check Report\",\"scopeType\":\"MONTHLY\",\"scopeValue\":\"2026-04\",\"generatedBy\":\"admin@broker.com\"}")
RPT_ID=$(echo $RPT_RESP | python -c "import sys,json; d=json.load(sys.stdin); print(d.get('id','MISSING'))" 2>/dev/null)
check "Create report"           "$(echo $RPT_RESP | python -c "import sys,json; d=json.load(sys.stdin); print('200' if 'id' in d else '500')" 2>/dev/null)" "200"
check "Get all reports"         "$(curl -s -o /dev/null -w '%{http_code}' $BASE/api/v1/reports -H "Authorization: Bearer $ADMIN")" "200"
check "Funnel analytics"        "$(curl -s -o /dev/null -w '%{http_code}' $BASE/api/v1/reports/analytics/funnel -H "Authorization: Bearer $ADMIN")" "200"
check "Publish report"          "$(curl -s -o /dev/null -w '%{http_code}' -X PATCH $BASE/api/v1/reports/$RPT_ID/publish -H "Authorization: Bearer $ADMIN")" "200"

# ── SUMMARY ───────────────────────────────────────────────────
echo ""
echo "================================================"
echo " TOTAL PASSED : $PASS"
echo " TOTAL FAILED : $FAIL"
echo "================================================"
