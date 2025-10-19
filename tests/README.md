# Testing Documentation

이 문서는 모두의 태양광 플랫폼의 종합 테스트 전략과 실행 방법을 설명합니다.

## 테스트 구조

```
tests/
├── unit/                 # 단위 테스트
│   ├── auth.test.ts     # 인증 유틸리티 테스트
│   ├── validation.test.ts # 검증 함수 테스트
│   └── format.test.ts   # 포맷팅 함수 테스트
├── integration/         # 통합 테스트
│   ├── auth-api.test.ts # 인증 API 테스트
│   └── projects-api.test.ts # 프로젝트 API 테스트
├── e2e/                 # E2E 테스트
│   ├── auth.spec.ts     # 인증 플로우 테스트
│   ├── investment-flow.spec.ts # 투자 플로우 테스트
│   └── dashboard.spec.ts # 대시보드 테스트
├── performance/         # 성능 테스트
│   └── api-performance.test.ts
├── security/           # 보안 테스트
│   └── security.test.ts
└── README.md           # 이 문서
```

## 테스트 실행 방법

### 전체 테스트 실행
```bash
npm run test:all
```

### 개별 테스트 타입 실행

#### 단위 테스트
```bash
npm run test:unit
```

#### 통합 테스트
```bash
npm run test:integration
```

#### E2E 테스트
```bash
npm run test:e2e
```

#### 성능 테스트
```bash
npm run test:performance
```

#### 보안 테스트
```bash
npm run test:security
```

### 개발 중 테스트

#### 감시 모드로 단위 테스트 실행
```bash
npm run test:watch
```

#### E2E 테스트 UI 모드
```bash
npm run test:e2e:ui
```

#### 커버리지 리포트 생성
```bash
npm run test:coverage
```

## 테스트 환경 설정

### 필수 환경 변수
```bash
# .env.test
DATABASE_URL="postgresql://test:test@localhost:5432/test_db"
JWT_SECRET="test-jwt-secret-key"
ENCRYPTION_KEY="test-encryption-key-32-characters"
API_BASE_URL="http://localhost:3000"
```

### 테스트 데이터베이스 설정
```bash
# 테스트 데이터베이스 생성
createdb test_db

# 테스트 스키마 적용
npx prisma db push --schema=./prisma/schema.prisma
```

## 테스트 작성 가이드라인

### 단위 테스트
- 개별 함수나 컴포넌트의 동작을 테스트
- 외부 의존성은 모킹
- 빠른 실행 속도 유지
- 높은 커버리지 목표 (80% 이상)

### 통합 테스트
- API 엔드포인트의 전체 플로우 테스트
- 실제 데이터베이스 연결 사용 (테스트 DB)
- 인증, 권한, 데이터 검증 포함

### E2E 테스트
- 실제 사용자 시나리오 테스트
- 브라우저 자동화를 통한 UI 테스트
- 중요한 비즈니스 플로우 우선

### 성능 테스트
- API 응답 시간 측정
- 동시 요청 처리 능력 테스트
- 메모리 사용량 모니터링

### 보안 테스트
- 인증/권한 검증
- 입력 검증 및 XSS/SQL 인젝션 방지
- 레이트 리미팅 테스트

## 테스트 데이터 관리

### 테스트 픽스처
```typescript
// tests/fixtures/users.ts
export const testUsers = {
  validUser: {
    email: 'test@example.com',
    password: 'StrongPassword123!',
    phoneNumber: '010-1234-5678'
  },
  adminUser: {
    email: 'admin@example.com',
    password: 'AdminPassword123!',
    role: 'ADMIN'
  }
}
```

### 테스트 헬퍼 함수
```typescript
// tests/helpers/auth.ts
export const createTestUser = async (userData: Partial<User>) => {
  // 테스트 사용자 생성 로직
}

export const getAuthToken = async (email: string, password: string) => {
  // 인증 토큰 획득 로직
}
```

## CI/CD 통합

### GitHub Actions 설정
```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run test:all
      - run: npm run test:coverage
```

## 테스트 커버리지 목표

- **전체 커버리지**: 80% 이상
- **라이브러리 함수 (src/lib/)**: 85% 이상
- **유틸리티 함수 (src/utils/)**: 90% 이상
- **컴포넌트**: 75% 이상
- **API 엔드포인트**: 85% 이상

## 뮤테이션 테스트

뮤테이션 테스트를 통해 테스트의 품질을 검증합니다:

```bash
npm run test:mutation
```

목표 뮤테이션 스코어: 80% 이상

## 테스트 모니터링

### 성능 벤치마크
- API 응답 시간: < 500ms (평균)
- 페이지 로드 시간: < 2초
- 데이터베이스 쿼리: < 100ms (단순 쿼리)

### 보안 체크리스트
- [ ] 인증 없이 보호된 엔드포인트 접근 불가
- [ ] SQL 인젝션 방지
- [ ] XSS 공격 방지
- [ ] CSRF 토큰 검증
- [ ] 레이트 리미팅 적용
- [ ] 민감한 데이터 암호화

## 문제 해결

### 일반적인 테스트 실패 원인

1. **데이터베이스 연결 실패**
   - 테스트 DB가 실행 중인지 확인
   - 환경 변수 설정 확인

2. **E2E 테스트 실패**
   - 개발 서버가 실행 중인지 확인
   - 브라우저 드라이버 설치 확인

3. **성능 테스트 실패**
   - 시스템 리소스 사용량 확인
   - 네트워크 지연 시간 고려

### 디버깅 팁

```bash
# 특정 테스트만 실행
npm test -- --testNamePattern="should login"

# 디버그 모드로 E2E 테스트 실행
npm run test:e2e -- --debug

# 상세한 에러 로그 출력
npm test -- --verbose
```

## 기여 가이드라인

새로운 기능을 추가할 때는 반드시 해당하는 테스트를 함께 작성해주세요:

1. 새로운 API 엔드포인트 → 통합 테스트 추가
2. 새로운 UI 컴포넌트 → 단위 테스트 추가
3. 새로운 사용자 플로우 → E2E 테스트 추가
4. 성능에 민감한 기능 → 성능 테스트 추가
5. 보안 관련 기능 → 보안 테스트 추가
## 추
가된 테스트 유형

### 컴포넌트 테스트
```bash
npm run test:components
```
React 컴포넌트의 렌더링, 상호작용, 접근성을 테스트합니다.

### 접근성 테스트
```bash
npm run test:accessibility
```
WCAG 2.1 AA 준수를 위한 자동화된 접근성 테스트를 실행합니다.

### 뮤테이션 테스트
```bash
npm run test:mutation
```
코드 변경(뮤테이션)을 통해 테스트의 효과성을 검증합니다.

## 테스트 헬퍼 사용법

### 테스트 유틸리티
```typescript
import { render, screen, createMockUser } from '@/tests/helpers/test-utils'

test('should render user info', () => {
  const mockUser = createMockUser({ name: '홍길동' })
  render(<UserProfile user={mockUser} />)
  
  expect(screen.getByText('홍길동')).toBeInTheDocument()
})
```

### 목 데이터 생성
```typescript
import { generateMockProject, koreanTestData } from '@/tests/helpers/mock-data'

test('should handle project data', () => {
  const project = generateMockProject({
    name: '테스트 프로젝트',
    location: koreanTestData.projectLocations[0]
  })
  
  expect(project.name).toBe('테스트 프로젝트')
})
```

## CI/CD 통합

### 자동화된 테스트 실행
- Pull Request 시 전체 테스트 스위트 실행
- 커버리지 리포트 자동 생성
- 접근성 테스트 결과 리포팅
- 뮤테이션 테스트 스코어 추적

### 품질 게이트
- 테스트 커버리지 80% 미만 시 빌드 실패
- 접근성 위반 발견 시 경고
- 뮤테이션 스코어 50% 미만 시 빌드 실패

## 성능 벤치마크 업데이트

### 컴포넌트 렌더링 성능
- 복잡한 컴포넌트 렌더링: < 100ms
- 리스트 컴포넌트 (100개 항목): < 200ms
- 폼 컴포넌트 상호작용: < 50ms

### 테스트 실행 성능
- 단위 테스트: < 30초
- 통합 테스트: < 2분
- E2E 테스트: < 10분
- 전체 테스트 스위트: < 15분