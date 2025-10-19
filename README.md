# 모두의 태양광 (Citizen Solar Investment Platform)

시민참여형 재생에너지 투자 플랫폼으로, 개인 투자자와 태양광 발전 사업을 연결하여 소액부터 안정적인 재생에너지 투자가 가능한 협동조합 기반 플랫폼입니다.

## 🏗️ Clean Architecture 구현

이 프로젝트는 **Clean Architecture** 패턴을 적용하여 구축되었습니다. Robert C. Martin의 Clean Architecture 원칙을 따라 의존성 규칙을 준수하고 레이어별 책임을 명확히 분리했습니다.

### 아키텍처 특징
- ✅ **의존성 역전**: 외부 레이어가 내부 레이어에 의존
- ✅ **비즈니스 로직 독립성**: 프레임워크와 분리된 도메인 로직
- ✅ **테스트 용이성**: 의존성 주입을 통한 모킹 가능
- ✅ **확장성**: 새로운 기능 추가 시 기존 코드 영향 최소화
- ✅ **유지보수성**: 명확한 책임 분리로 코드 이해도 향상

### 레이어 구조
```
src/
├── domain/                 # 🔵 Domain Layer (비즈니스 엔티티)
├── application/           # 🟢 Application Layer (유스케이스)
├── infrastructure/        # 🟡 Infrastructure Layer (어댑터)
└── frameworks/           # 🔴 Frameworks Layer (외부 도구)
```

📖 **자세한 아키텍처 문서**: [Clean Architecture Guide](./docs/CLEAN_ARCHITECTURE.md)  
👨‍💻 **개발자 가이드**: [Developer Guide](./docs/DEVELOPER_GUIDE.md)

## 🌟 주요 기능

- **사용자 인증 및 본인인증**: 안전한 회원가입과 본인인증 시스템
- **투자 프로젝트 관리**: 태양광 발전소 투자 기회 제공
- **투자 신청 프로세스**: 간편한 투자 신청 및 심사 시스템
- **결제 및 입금 관리**: 가상계좌를 통한 안전한 투자금 관리
- **증서 발급**: 조합원증, 출자증서, 대출증서 자동 발급
- **회원 대시보드**: 투자 현황 및 수익률 실시간 확인
- **배당금 지급**: 자동화된 배당금 지급 시스템
- **협동조합 거버넌스**: 민주적 의사결정 참여
- **캠페인 참여**: 부지 발굴, 펀딩, 조합원 모집 참여

## 🛠 기술 스택

### Frontend
- **Framework**: Next.js 15 with React 19
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **Testing**: Jest + React Testing Library

### Backend
- **Runtime**: Node.js 20 LTS
- **Framework**: Next.js API Routes
- **Database**: Supabase PostgreSQL with Prisma ORM
- **Architecture**: Clean Architecture Pattern
- **Authentication**: JWT with jose library

### Development Tools
- **Code Quality**: ESLint + Prettier
- **Git Hooks**: Husky + lint-staged
- **Hosting**: Vercel (권장)

## 🚀 시작하기

### 사전 요구사항

- Node.js 20 LTS 이상
- Git
- Supabase 계정 (무료)

### 설치 및 실행

1. **저장소 클론**
   ```bash
   git clone <repository-url>
   cd citizen-solar-investment
   ```

2. **의존성 설치**
   ```bash
   npm install
   ```

3. **Supabase 설정**
   - [Supabase](https://supabase.com)에서 무료 계정 생성
   - 새 프로젝트 생성 (Region: Seoul 권장)
   - Database 연결 정보 확인

   자세한 내용은 [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) 참고

4. **환경 변수 설정**
   ```bash
   cp .env.example .env.local
   # .env.local 파일을 편집하여 Supabase 연결 정보 설정
   ```

   필수 환경 변수:
   ```env
   DATABASE_URL="your-supabase-connection-pooling-url"
   DIRECT_URL="your-supabase-direct-connection-url"
   ```

5. **데이터베이스 설정**
   ```bash
   # Prisma 클라이언트 생성
   npm run db:generate

   # 데이터베이스 스키마 적용
   npm run db:push

   # 샘플 데이터 생성 (선택사항)
   npm run db:seed
   ```

6. **개발 서버 실행**
   ```bash
   npm run dev
   ```

7. **브라우저에서 확인**
   [http://localhost:3000](http://localhost:3000)

### 개발 명령어

```bash
# 개발 서버 실행
npm run dev

# 빌드
npm run build

# 프로덕션 서버 실행
npm start

# 린팅
npm run lint
npm run lint:fix

# 포맷팅
npm run format
npm run format:check

# 테스트
npm run test
npm run test:watch
npm run test:coverage
```

## 📁 프로젝트 구조

### Clean Architecture 레이어 구조

```
src/
├── domain/                 # 🔵 Domain Layer
│   ├── entities/          # 도메인 엔티티 (User, Investment, Project)
│   ├── value-objects/     # 값 객체 (Money, Email, PhoneNumber)
│   └── interfaces/        # 도메인 인터페이스
├── application/           # 🟢 Application Layer
│   ├── use-cases/         # 유스케이스 (CreateInvestment, ProcessDividend)
│   ├── dto/              # 데이터 전송 객체
│   └── interfaces/        # 애플리케이션 인터페이스
├── infrastructure/        # 🟡 Infrastructure Layer
│   ├── controllers/       # API 컨트롤러
│   ├── repositories/      # 데이터 저장소 구현 (Prisma)
│   ├── gateways/         # 외부 서비스 게이트웨이 (결제, 알림)
│   ├── mappers/          # 데이터 매핑
│   └── services/         # 인프라 서비스
├── frameworks/           # 🔴 Frameworks Layer
│   ├── web/             # Next.js 관련 (DI 컨테이너, API 팩토리)
│   └── database/        # Prisma 설정 및 관리
├── shared/              # 🔗 공통 레이어
│   ├── types/           # 공통 타입 정의
│   ├── constants/       # 상수
│   └── utils/           # 유틸리티 함수
├── app/                 # Next.js App Router
├── components/          # React 컴포넌트
├── hooks/              # 커스텀 React 훅
├── lib/                # 레거시 라이브러리 (마이그레이션 예정)
└── styles/             # 전역 스타일
```

### 의존성 흐름
```
Frameworks → Infrastructure → Application → Domain
    ↑              ↑              ↑           ↑
  Next.js      Controllers    Use Cases   Entities
  Prisma       Repositories     DTOs      Value Objects
  External     Gateways      Interfaces   Interfaces
```

## 🧪 테스트

```bash
# 모든 테스트 실행
npm run test

# 테스트 감시 모드
npm run test:watch

# 커버리지 리포트
npm run test:coverage

# E2E 테스트
npm run test:e2e

# 아키텍처 검증
node scripts/validate-clean-architecture.js

# 성능 테스트
npm run test:performance

# 데이터베이스 관리
npm run db:generate    # Prisma 클라이언트 생성
npm run db:push        # 스키마를 데이터베이스에 적용
npm run db:migrate     # 마이그레이션 생성 및 적용
npm run db:seed        # 샘플 데이터 생성
npm run db:studio      # Prisma Studio 실행
npm run db:reset       # 데이터베이스 초기화
```

## 📝 개발 가이드

### Clean Architecture 개발 원칙

1. **도메인 우선 접근법**: 새로운 기능은 항상 도메인 레이어부터 시작
2. **의존성 규칙 준수**: 내부 레이어는 외부 레이어를 알지 못함
3. **인터페이스 활용**: 구현체가 아닌 인터페이스에 의존
4. **단일 책임 원칙**: 각 클래스와 모듈은 하나의 책임만 가짐

### 새로운 기능 추가 절차

1. **도메인 모델링**: 엔티티와 값 객체 정의
2. **유스케이스 설계**: 애플리케이션 로직 구현
3. **인터페이스 정의**: 필요한 저장소/게이트웨이 인터페이스
4. **인프라 구현**: 컨트롤러, 저장소, 게이트웨이 구현
5. **API 연결**: Next.js API 라우트와 연결
6. **테스트 작성**: 각 레이어별 테스트 구현

### 코드 스타일 및 컨벤션

- **파일명**: PascalCase (클래스), camelCase (함수)
- **의존성 주입**: 생성자 주입 방식 사용
- **에러 처리**: 도메인별 커스텀 에러 정의
- **테스트**: 각 레이어별 단위 테스트 필수

### 개발 도구

```bash
# 아키텍처 검증
node scripts/validate-clean-architecture.js

# 성능 벤치마크
node scripts/performance-benchmark.js

# 시스템 테스트
npm run test:system

# 코드 품질 검사
npm run lint && npm run type-check
```

### 커밋 컨벤션
```bash
feat(domain): add investment calculation logic
test(application): add investment use case tests
refactor(infrastructure): optimize database queries
docs(architecture): update clean architecture guide
```

### 브랜치 전략
- `main`: 프로덕션 브랜치
- `develop`: 개발 브랜치
- `feature/*`: 기능 개발 브랜치
- `refactor/*`: 리팩토링 브랜치

## 🔒 보안 고려사항

- 개인정보 암호화 저장
- JWT 기반 인증
- HTTPS 통신 강제
- SQL Injection 방지
- XSS 공격 방지

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 문의

프로젝트에 대한 문의사항이 있으시면 이슈를 생성해 주세요.
