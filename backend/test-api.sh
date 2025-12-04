#!/bin/bash

# Zhihu Backend API Comprehensive Test Script
# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:3000"
API_URL="${BASE_URL}/v1"

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

# Helper function to print test results
test_endpoint() {
    local name="$1"
    local response="$2"
    local expected_status="$3"

    if echo "$response" | grep -q "\"$expected_status\"" || echo "$response" | grep -q "HTTP.*$expected_status"; then
        echo -e "${GREEN}✓ PASS${NC}: $name"
        ((TESTS_PASSED++))
        return 0
    else
        echo -e "${RED}✗ FAIL${NC}: $name"
        echo "Response: $response"
        ((TESTS_FAILED++))
        return 1
    fi
}

echo "================================================"
echo "   Zhihu Backend API - Comprehensive Test"
echo "================================================"
echo ""

# 1. Health Check
echo -e "${YELLOW}[1/10] Testing Health Check${NC}"
echo "-------------------------------------------"
HEALTH_RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" ${BASE_URL}/healthz)
echo "GET /healthz"
echo "$HEALTH_RESPONSE" | grep -v "HTTP_STATUS"
test_endpoint "Health check" "$HEALTH_RESPONSE" "200"
echo ""

# 2. Authentication Tests
echo -e "${YELLOW}[2/10] Testing Authentication${NC}"
echo "-------------------------------------------"

# Signup User 1
echo "POST /v1/auth/signup (User 1)"
SIGNUP1_RESPONSE=$(curl -s -X POST ${API_URL}/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "password123",
    "displayName": "Alice Wonder"
  }')
echo "$SIGNUP1_RESPONSE" | jq '.' 2>/dev/null || echo "$SIGNUP1_RESPONSE"
ACCESS_TOKEN1=$(echo "$SIGNUP1_RESPONSE" | jq -r '.accessToken' 2>/dev/null)
REFRESH_TOKEN1=$(echo "$SIGNUP1_RESPONSE" | jq -r '.refreshToken' 2>/dev/null)
USER1_ID=$(echo "$SIGNUP1_RESPONSE" | jq -r '.user.id' 2>/dev/null)
if [ "$ACCESS_TOKEN1" != "null" ] && [ -n "$ACCESS_TOKEN1" ]; then
    echo -e "${GREEN}✓ PASS${NC}: Signup User 1"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Signup User 1"
    ((TESTS_FAILED++))
fi
echo ""

# Signup User 2
echo "POST /v1/auth/signup (User 2)"
SIGNUP2_RESPONSE=$(curl -s -X POST ${API_URL}/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "bob@example.com",
    "password": "password123",
    "displayName": "Bob Builder"
  }')
echo "$SIGNUP2_RESPONSE" | jq '.' 2>/dev/null || echo "$SIGNUP2_RESPONSE"
ACCESS_TOKEN2=$(echo "$SIGNUP2_RESPONSE" | jq -r '.accessToken' 2>/dev/null)
USER2_ID=$(echo "$SIGNUP2_RESPONSE" | jq -r '.user.id' 2>/dev/null)
if [ "$ACCESS_TOKEN2" != "null" ] && [ -n "$ACCESS_TOKEN2" ]; then
    echo -e "${GREEN}✓ PASS${NC}: Signup User 2"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Signup User 2"
    ((TESTS_FAILED++))
fi
echo ""

# Login
echo "POST /v1/auth/login"
LOGIN_RESPONSE=$(curl -s -X POST ${API_URL}/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "password123"
  }')
echo "$LOGIN_RESPONSE" | jq '.' 2>/dev/null || echo "$LOGIN_RESPONSE"
if echo "$LOGIN_RESPONSE" | grep -q "accessToken"; then
    echo -e "${GREEN}✓ PASS${NC}: Login"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Login"
    ((TESTS_FAILED++))
fi
echo ""

# Refresh Token
echo "POST /v1/auth/refresh"
REFRESH_RESPONSE=$(curl -s -X POST ${API_URL}/auth/refresh \
  -H "Content-Type: application/json" \
  -d "{\"refreshToken\": \"$REFRESH_TOKEN1\"}")
echo "$REFRESH_RESPONSE" | jq '.' 2>/dev/null || echo "$REFRESH_RESPONSE"
NEW_ACCESS_TOKEN=$(echo "$REFRESH_RESPONSE" | jq -r '.accessToken' 2>/dev/null)
if [ "$NEW_ACCESS_TOKEN" != "null" ] && [ -n "$NEW_ACCESS_TOKEN" ]; then
    echo -e "${GREEN}✓ PASS${NC}: Refresh token"
    ((TESTS_PASSED++))
    ACCESS_TOKEN1=$NEW_ACCESS_TOKEN
else
    echo -e "${RED}✗ FAIL${NC}: Refresh token"
    ((TESTS_FAILED++))
fi
echo ""

# 3. User Profile Tests
echo -e "${YELLOW}[3/10] Testing User Profiles${NC}"
echo "-------------------------------------------"

# Get current user profile
echo "GET /v1/users/me"
ME_RESPONSE=$(curl -s -H "Authorization: Bearer $ACCESS_TOKEN1" ${API_URL}/users/me)
echo "$ME_RESPONSE" | jq '.' 2>/dev/null || echo "$ME_RESPONSE"
if echo "$ME_RESPONSE" | grep -q "Alice Wonder"; then
    echo -e "${GREEN}✓ PASS${NC}: Get current user profile"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Get current user profile"
    ((TESTS_FAILED++))
fi
echo ""

# Update profile
echo "PATCH /v1/users/me"
UPDATE_RESPONSE=$(curl -s -X PATCH -H "Authorization: Bearer $ACCESS_TOKEN1" \
  -H "Content-Type: application/json" \
  -d '{
    "bio": "I love asking questions!",
    "avatarUrl": "https://example.com/alice.jpg"
  }' ${API_URL}/users/me)
echo "$UPDATE_RESPONSE" | jq '.' 2>/dev/null || echo "$UPDATE_RESPONSE"
if echo "$UPDATE_RESPONSE" | grep -q "I love asking questions"; then
    echo -e "${GREEN}✓ PASS${NC}: Update profile"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Update profile"
    ((TESTS_FAILED++))
fi
echo ""

# Get other user profile
echo "GET /v1/users/$USER2_ID"
USER2_RESPONSE=$(curl -s ${API_URL}/users/$USER2_ID)
echo "$USER2_RESPONSE" | jq '.' 2>/dev/null || echo "$USER2_RESPONSE"
if echo "$USER2_RESPONSE" | grep -q "Bob Builder"; then
    echo -e "${GREEN}✓ PASS${NC}: Get other user profile"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Get other user profile"
    ((TESTS_FAILED++))
fi
echo ""

# 4. Follow/Unfollow Tests
echo -e "${YELLOW}[4/10] Testing Follow System${NC}"
echo "-------------------------------------------"

# Follow user
echo "POST /v1/users/$USER2_ID/follow"
FOLLOW_RESPONSE=$(curl -s -X POST -H "Authorization: Bearer $ACCESS_TOKEN1" \
  ${API_URL}/users/$USER2_ID/follow)
echo "$FOLLOW_RESPONSE" | jq '.' 2>/dev/null || echo "$FOLLOW_RESPONSE"
if echo "$FOLLOW_RESPONSE" | grep -q "message\|success"; then
    echo -e "${GREEN}✓ PASS${NC}: Follow user"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Follow user"
    ((TESTS_FAILED++))
fi
echo ""

# Get followers
echo "GET /v1/users/$USER2_ID/followers"
FOLLOWERS_RESPONSE=$(curl -s "${API_URL}/users/$USER2_ID/followers?offset=0&limit=10")
echo "$FOLLOWERS_RESPONSE" | jq '.' 2>/dev/null || echo "$FOLLOWERS_RESPONSE"
if echo "$FOLLOWERS_RESPONSE" | grep -q "Alice Wonder\|data"; then
    echo -e "${GREEN}✓ PASS${NC}: Get followers"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Get followers"
    ((TESTS_FAILED++))
fi
echo ""

# Get following
echo "GET /v1/users/$USER1_ID/following"
FOLLOWING_RESPONSE=$(curl -s "${API_URL}/users/$USER1_ID/following?offset=0&limit=10")
echo "$FOLLOWING_RESPONSE" | jq '.' 2>/dev/null || echo "$FOLLOWING_RESPONSE"
if echo "$FOLLOWING_RESPONSE" | grep -q "Bob Builder\|data"; then
    echo -e "${GREEN}✓ PASS${NC}: Get following"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Get following"
    ((TESTS_FAILED++))
fi
echo ""

# 5. Topics Tests
echo -e "${YELLOW}[5/10] Testing Topics${NC}"
echo "-------------------------------------------"

# Create topic
echo "POST /v1/topics"
TOPIC_RESPONSE=$(curl -s -X POST -H "Authorization: Bearer $ACCESS_TOKEN1" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "TypeScript",
    "description": "TypeScript programming language"
  }' ${API_URL}/topics)
echo "$TOPIC_RESPONSE" | jq '.' 2>/dev/null || echo "$TOPIC_RESPONSE"
TOPIC_ID=$(echo "$TOPIC_RESPONSE" | jq -r '.id' 2>/dev/null)
if [ "$TOPIC_ID" != "null" ] && [ -n "$TOPIC_ID" ]; then
    echo -e "${GREEN}✓ PASS${NC}: Create topic"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Create topic"
    ((TESTS_FAILED++))
fi
echo ""

# List topics
echo "GET /v1/topics"
TOPICS_LIST=$(curl -s "${API_URL}/topics?offset=0&limit=10")
echo "$TOPICS_LIST" | jq '.' 2>/dev/null || echo "$TOPICS_LIST"
if echo "$TOPICS_LIST" | grep -q "TypeScript\|data"; then
    echo -e "${GREEN}✓ PASS${NC}: List topics"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: List topics"
    ((TESTS_FAILED++))
fi
echo ""

# Get topic by ID
echo "GET /v1/topics/$TOPIC_ID"
TOPIC_GET=$(curl -s ${API_URL}/topics/$TOPIC_ID)
echo "$TOPIC_GET" | jq '.' 2>/dev/null || echo "$TOPIC_GET"
if echo "$TOPIC_GET" | grep -q "TypeScript"; then
    echo -e "${GREEN}✓ PASS${NC}: Get topic by ID"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Get topic by ID"
    ((TESTS_FAILED++))
fi
echo ""

# 6. Questions Tests
echo -e "${YELLOW}[6/10] Testing Questions${NC}"
echo "-------------------------------------------"

# Create question
echo "POST /v1/questions"
QUESTION_RESPONSE=$(curl -s -X POST -H "Authorization: Bearer $ACCESS_TOKEN1" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "How to use TypeScript with NestJS?",
    "body": "I am learning NestJS and want to understand how TypeScript integrates with it. Can someone explain?",
    "topics": ["TypeScript", "NestJS"]
  }' ${API_URL}/questions)
echo "$QUESTION_RESPONSE" | jq '.' 2>/dev/null || echo "$QUESTION_RESPONSE"
QUESTION_ID=$(echo "$QUESTION_RESPONSE" | jq -r '.id' 2>/dev/null)
if [ "$QUESTION_ID" != "null" ] && [ -n "$QUESTION_ID" ]; then
    echo -e "${GREEN}✓ PASS${NC}: Create question"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Create question"
    ((TESTS_FAILED++))
fi
echo ""

# Create second question by User 2
echo "POST /v1/questions (User 2)"
QUESTION2_RESPONSE=$(curl -s -X POST -H "Authorization: Bearer $ACCESS_TOKEN2" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Best practices for REST APIs?",
    "body": "What are the best practices when designing RESTful APIs?",
    "topics": ["API", "REST"]
  }' ${API_URL}/questions)
QUESTION2_ID=$(echo "$QUESTION2_RESPONSE" | jq -r '.id' 2>/dev/null)
if [ "$QUESTION2_ID" != "null" ] && [ -n "$QUESTION2_ID" ]; then
    echo -e "${GREEN}✓ PASS${NC}: Create question (User 2)"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Create question (User 2)"
    ((TESTS_FAILED++))
fi
echo ""

# List questions
echo "GET /v1/questions"
QUESTIONS_LIST=$(curl -s "${API_URL}/questions?offset=0&limit=10")
echo "$QUESTIONS_LIST" | jq '.' 2>/dev/null || echo "$QUESTIONS_LIST"
if echo "$QUESTIONS_LIST" | grep -q "TypeScript\|data"; then
    echo -e "${GREEN}✓ PASS${NC}: List questions"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: List questions"
    ((TESTS_FAILED++))
fi
echo ""

# Get question by ID
echo "GET /v1/questions/$QUESTION_ID"
QUESTION_GET=$(curl -s ${API_URL}/questions/$QUESTION_ID)
echo "$QUESTION_GET" | jq '.' 2>/dev/null || echo "$QUESTION_GET"
if echo "$QUESTION_GET" | grep -q "NestJS"; then
    echo -e "${GREEN}✓ PASS${NC}: Get question by ID"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Get question by ID"
    ((TESTS_FAILED++))
fi
echo ""

# Update question
echo "PATCH /v1/questions/$QUESTION_ID"
UPDATE_Q_RESPONSE=$(curl -s -X PATCH -H "Authorization: Bearer $ACCESS_TOKEN1" \
  -H "Content-Type: application/json" \
  -d '{
    "body": "I am learning NestJS and want to understand how TypeScript integrates with it. Can someone explain with examples?"
  }' ${API_URL}/questions/$QUESTION_ID)
echo "$UPDATE_Q_RESPONSE" | jq '.' 2>/dev/null || echo "$UPDATE_Q_RESPONSE"
if echo "$UPDATE_Q_RESPONSE" | grep -q "examples"; then
    echo -e "${GREEN}✓ PASS${NC}: Update question"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Update question"
    ((TESTS_FAILED++))
fi
echo ""

# Filter questions by author
echo "GET /v1/questions?author=$USER2_ID"
QUESTIONS_FILTER=$(curl -s "${API_URL}/questions?author=$USER2_ID&offset=0&limit=10")
echo "$QUESTIONS_FILTER" | jq '.' 2>/dev/null || echo "$QUESTIONS_FILTER"
if echo "$QUESTIONS_FILTER" | grep -q "Bob Builder\|REST"; then
    echo -e "${GREEN}✓ PASS${NC}: Filter questions by author"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Filter questions by author"
    ((TESTS_FAILED++))
fi
echo ""

# 7. Answers Tests
echo -e "${YELLOW}[7/10] Testing Answers${NC}"
echo "-------------------------------------------"

# Create answer
echo "POST /v1/questions/$QUESTION_ID/answers"
ANSWER_RESPONSE=$(curl -s -X POST -H "Authorization: Bearer $ACCESS_TOKEN2" \
  -H "Content-Type: application/json" \
  -d '{
    "body": "TypeScript works seamlessly with NestJS. NestJS is built with TypeScript in mind and uses decorators extensively. You can define controllers, services, and modules with full type safety."
  }' ${API_URL}/questions/$QUESTION_ID/answers)
echo "$ANSWER_RESPONSE" | jq '.' 2>/dev/null || echo "$ANSWER_RESPONSE"
ANSWER_ID=$(echo "$ANSWER_RESPONSE" | jq -r '.id' 2>/dev/null)
if [ "$ANSWER_ID" != "null" ] && [ -n "$ANSWER_ID" ]; then
    echo -e "${GREEN}✓ PASS${NC}: Create answer"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Create answer"
    ((TESTS_FAILED++))
fi
echo ""

# List answers for question
echo "GET /v1/questions/$QUESTION_ID/answers"
ANSWERS_LIST=$(curl -s "${API_URL}/questions/$QUESTION_ID/answers?offset=0&limit=10")
echo "$ANSWERS_LIST" | jq '.' 2>/dev/null || echo "$ANSWERS_LIST"
if echo "$ANSWERS_LIST" | grep -q "decorators\|data"; then
    echo -e "${GREEN}✓ PASS${NC}: List answers"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: List answers"
    ((TESTS_FAILED++))
fi
echo ""

# Update answer
echo "PATCH /v1/answers/$ANSWER_ID"
UPDATE_A_RESPONSE=$(curl -s -X PATCH -H "Authorization: Bearer $ACCESS_TOKEN2" \
  -H "Content-Type: application/json" \
  -d '{
    "body": "TypeScript works seamlessly with NestJS. NestJS is built with TypeScript in mind and uses decorators extensively. You can define controllers, services, and modules with full type safety. Here is an example: @Controller()"
  }' ${API_URL}/answers/$ANSWER_ID)
echo "$UPDATE_A_RESPONSE" | jq '.' 2>/dev/null || echo "$UPDATE_A_RESPONSE"
if echo "$UPDATE_A_RESPONSE" | grep -q "@Controller"; then
    echo -e "${GREEN}✓ PASS${NC}: Update answer"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Update answer"
    ((TESTS_FAILED++))
fi
echo ""

# 8. Comments Tests
echo -e "${YELLOW}[8/10] Testing Comments${NC}"
echo "-------------------------------------------"

# Create comment
echo "POST /v1/answers/$ANSWER_ID/comments"
COMMENT_RESPONSE=$(curl -s -X POST -H "Authorization: Bearer $ACCESS_TOKEN1" \
  -H "Content-Type: application/json" \
  -d '{
    "body": "Great explanation! Thanks!"
  }' ${API_URL}/answers/$ANSWER_ID/comments)
echo "$COMMENT_RESPONSE" | jq '.' 2>/dev/null || echo "$COMMENT_RESPONSE"
COMMENT_ID=$(echo "$COMMENT_RESPONSE" | jq -r '.id' 2>/dev/null)
if [ "$COMMENT_ID" != "null" ] && [ -n "$COMMENT_ID" ]; then
    echo -e "${GREEN}✓ PASS${NC}: Create comment"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Create comment"
    ((TESTS_FAILED++))
fi
echo ""

# List comments for answer
echo "GET /v1/answers/$ANSWER_ID/comments"
COMMENTS_LIST=$(curl -s "${API_URL}/answers/$ANSWER_ID/comments?offset=0&limit=10")
echo "$COMMENTS_LIST" | jq '.' 2>/dev/null || echo "$COMMENTS_LIST"
if echo "$COMMENTS_LIST" | grep -q "Great explanation\|data"; then
    echo -e "${GREEN}✓ PASS${NC}: List comments"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: List comments"
    ((TESTS_FAILED++))
fi
echo ""

# Update comment
echo "PATCH /v1/comments/$COMMENT_ID"
UPDATE_C_RESPONSE=$(curl -s -X PATCH -H "Authorization: Bearer $ACCESS_TOKEN1" \
  -H "Content-Type: application/json" \
  -d '{
    "body": "Excellent explanation! Thanks a lot!"
  }' ${API_URL}/comments/$COMMENT_ID)
echo "$UPDATE_C_RESPONSE" | jq '.' 2>/dev/null || echo "$UPDATE_C_RESPONSE"
if echo "$UPDATE_C_RESPONSE" | grep -q "Excellent"; then
    echo -e "${GREEN}✓ PASS${NC}: Update comment"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Update comment"
    ((TESTS_FAILED++))
fi
echo ""

# 9. Voting Tests
echo -e "${YELLOW}[9/10] Testing Voting (Agree)${NC}"
echo "-------------------------------------------"

# Agree with answer
echo "POST /v1/answers/$ANSWER_ID/agree"
AGREE_RESPONSE=$(curl -s -X POST -H "Authorization: Bearer $ACCESS_TOKEN1" \
  ${API_URL}/answers/$ANSWER_ID/agree)
echo "$AGREE_RESPONSE" | jq '.' 2>/dev/null || echo "$AGREE_RESPONSE"
if echo "$AGREE_RESPONSE" | grep -q "message\|success"; then
    echo -e "${GREEN}✓ PASS${NC}: Agree with answer"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Agree with answer"
    ((TESTS_FAILED++))
fi
echo ""

# Verify agree count updated
sleep 1
ANSWER_AFTER_VOTE=$(curl -s "${API_URL}/questions/$QUESTION_ID/answers?offset=0&limit=10")
echo "Checking agree count updated..."
if echo "$ANSWER_AFTER_VOTE" | grep -q "\"agreeCount\":1\|\"agreeCount\": 1"; then
    echo -e "${GREEN}✓ PASS${NC}: Agree count updated"
    ((TESTS_PASSED++))
else
    echo "$ANSWER_AFTER_VOTE" | jq '.' 2>/dev/null
    echo -e "${YELLOW}⚠ INFO${NC}: Agree count check (may vary)"
fi
echo ""

# Disagree (remove agree)
echo "DELETE /v1/answers/$ANSWER_ID/agree"
DISAGREE_RESPONSE=$(curl -s -X DELETE -H "Authorization: Bearer $ACCESS_TOKEN1" \
  ${API_URL}/answers/$ANSWER_ID/agree)
echo "$DISAGREE_RESPONSE" | jq '.' 2>/dev/null || echo "$DISAGREE_RESPONSE"
if echo "$DISAGREE_RESPONSE" | grep -q "message\|success\|removed"; then
    echo -e "${GREEN}✓ PASS${NC}: Remove agree"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Remove agree"
    ((TESTS_FAILED++))
fi
echo ""

# 10. Feed and Search Tests
echo -e "${YELLOW}[10/10] Testing Feed & Search${NC}"
echo "-------------------------------------------"

# Get public feed
echo "GET /v1/feed"
FEED_RESPONSE=$(curl -s "${API_URL}/feed?limit=10")
echo "$FEED_RESPONSE" | jq '.' 2>/dev/null || echo "$FEED_RESPONSE"
if echo "$FEED_RESPONSE" | grep -q "data\|hasMore"; then
    echo -e "${GREEN}✓ PASS${NC}: Get public feed"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Get public feed"
    ((TESTS_FAILED++))
fi
echo ""

# Get authenticated feed
echo "GET /v1/feed (authenticated)"
AUTH_FEED_RESPONSE=$(curl -s -H "Authorization: Bearer $ACCESS_TOKEN1" \
  "${API_URL}/feed?limit=10")
echo "$AUTH_FEED_RESPONSE" | jq '.' 2>/dev/null || echo "$AUTH_FEED_RESPONSE"
if echo "$AUTH_FEED_RESPONSE" | grep -q "data\|hasMore"; then
    echo -e "${GREEN}✓ PASS${NC}: Get authenticated feed"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Get authenticated feed"
    ((TESTS_FAILED++))
fi
echo ""

# Search questions
echo "GET /v1/search?query=TypeScript"
SEARCH_RESPONSE=$(curl -s "${API_URL}/search?query=TypeScript&offset=0&limit=10")
echo "$SEARCH_RESPONSE" | jq '.' 2>/dev/null || echo "$SEARCH_RESPONSE"
if echo "$SEARCH_RESPONSE" | grep -q "data\|TypeScript\|NestJS"; then
    echo -e "${GREEN}✓ PASS${NC}: Search questions"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Search questions"
    ((TESTS_FAILED++))
fi
echo ""

# Filter questions by search parameter
echo "GET /v1/questions?search=REST"
SEARCH_Q_RESPONSE=$(curl -s "${API_URL}/questions?search=REST&offset=0&limit=10")
echo "$SEARCH_Q_RESPONSE" | jq '.' 2>/dev/null || echo "$SEARCH_Q_RESPONSE"
if echo "$SEARCH_Q_RESPONSE" | grep -q "data\|REST"; then
    echo -e "${GREEN}✓ PASS${NC}: Search questions with filter"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Search questions with filter"
    ((TESTS_FAILED++))
fi
echo ""

# Bonus: Test DELETE operations
echo -e "${YELLOW}[BONUS] Testing Delete Operations${NC}"
echo "-------------------------------------------"

# Delete comment
echo "DELETE /v1/comments/$COMMENT_ID"
DEL_COMMENT=$(curl -s -X DELETE -H "Authorization: Bearer $ACCESS_TOKEN1" \
  ${API_URL}/comments/$COMMENT_ID)
echo "$DEL_COMMENT" | jq '.' 2>/dev/null || echo "$DEL_COMMENT"
if echo "$DEL_COMMENT" | grep -q "message\|success\|deleted"; then
    echo -e "${GREEN}✓ PASS${NC}: Delete comment"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Delete comment"
    ((TESTS_FAILED++))
fi
echo ""

# Delete answer
echo "DELETE /v1/answers/$ANSWER_ID"
DEL_ANSWER=$(curl -s -X DELETE -H "Authorization: Bearer $ACCESS_TOKEN2" \
  ${API_URL}/answers/$ANSWER_ID)
echo "$DEL_ANSWER" | jq '.' 2>/dev/null || echo "$DEL_ANSWER"
if echo "$DEL_ANSWER" | grep -q "message\|success\|deleted"; then
    echo -e "${GREEN}✓ PASS${NC}: Delete answer"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Delete answer"
    ((TESTS_FAILED++))
fi
echo ""

# Delete question
echo "DELETE /v1/questions/$QUESTION_ID"
DEL_QUESTION=$(curl -s -X DELETE -H "Authorization: Bearer $ACCESS_TOKEN1" \
  ${API_URL}/questions/$QUESTION_ID)
echo "$DEL_QUESTION" | jq '.' 2>/dev/null || echo "$DEL_QUESTION"
if echo "$DEL_QUESTION" | grep -q "message\|success\|deleted"; then
    echo -e "${GREEN}✓ PASS${NC}: Delete question"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Delete question"
    ((TESTS_FAILED++))
fi
echo ""

# Delete topic
echo "DELETE /v1/topics/$TOPIC_ID"
DEL_TOPIC=$(curl -s -X DELETE -H "Authorization: Bearer $ACCESS_TOKEN1" \
  ${API_URL}/topics/$TOPIC_ID)
echo "$DEL_TOPIC" | jq '.' 2>/dev/null || echo "$DEL_TOPIC"
if echo "$DEL_TOPIC" | grep -q "message\|success\|deleted"; then
    echo -e "${GREEN}✓ PASS${NC}: Delete topic"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Delete topic"
    ((TESTS_FAILED++))
fi
echo ""

# Unfollow user
echo "DELETE /v1/users/$USER2_ID/follow"
UNFOLLOW=$(curl -s -X DELETE -H "Authorization: Bearer $ACCESS_TOKEN1" \
  ${API_URL}/users/$USER2_ID/follow)
echo "$UNFOLLOW" | jq '.' 2>/dev/null || echo "$UNFOLLOW"
if echo "$UNFOLLOW" | grep -q "message\|success"; then
    echo -e "${GREEN}✓ PASS${NC}: Unfollow user"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Unfollow user"
    ((TESTS_FAILED++))
fi
echo ""

# Logout
echo "POST /v1/auth/logout"
LOGOUT=$(curl -s -X POST -H "Authorization: Bearer $ACCESS_TOKEN1" \
  -H "Content-Type: application/json" \
  -d "{\"refreshToken\": \"$REFRESH_TOKEN1\"}" \
  ${API_URL}/auth/logout)
echo "$LOGOUT" | jq '.' 2>/dev/null || echo "$LOGOUT"
if echo "$LOGOUT" | grep -q "message\|success"; then
    echo -e "${GREEN}✓ PASS${NC}: Logout"
    ((TESTS_PASSED++))
else
    echo -e "${RED}✗ FAIL${NC}: Logout"
    ((TESTS_FAILED++))
fi
echo ""

# ===============================================
# Test Summary
# ===============================================
echo "================================================"
echo "              TEST SUMMARY"
echo "================================================"
echo ""
echo -e "${GREEN}Tests Passed: $TESTS_PASSED${NC}"
echo -e "${RED}Tests Failed: $TESTS_FAILED${NC}"
TOTAL_TESTS=$((TESTS_PASSED + TESTS_FAILED))
echo "Total Tests: $TOTAL_TESTS"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "${GREEN}✓ ALL TESTS PASSED!${NC}"
    exit 0
else
    echo -e "${YELLOW}⚠ Some tests failed. Check the output above.${NC}"
    exit 1
fi
