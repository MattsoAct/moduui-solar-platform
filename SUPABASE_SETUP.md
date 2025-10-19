# Supabase PostgreSQL 설정 가이드

로컬 PostgreSQL 18 설치 시 초기화 오류가 발생하여 Supabase를 사용하기로 결정했습니다.

## Supabase 설정 단계

### 1. Supabase 계정 생성
1. https://supabase.com 방문
2. "Start your project" 클릭
3. GitHub 계정으로 로그인 (또는 이메일로 가입)

### 2. 새 프로젝트 생성
1. 대시보드에서 "New Project" 클릭
2. 프로젝트 정보 입력:
   - **Project name**: `citizen-solar-investment` (또는 원하는 이름)
   - **Database Password**: 강력한 비밀번호 생성 (저장해두세요!)
   - **Region**: `Northeast Asia (Seoul)` 선택 (가장 가까운 지역)
   - **Pricing Plan**: `Free` 선택

3. "Create new project" 클릭 (약 2분 소요)

### 3. 데이터베이스 연결 정보 가져오기
1. 프로젝트 대시보드에서 **Settings** (⚙️) 클릭
2. **Database** 메뉴 선택
3. **Connection string** 섹션에서:
   - **Connection pooling** 탭 선택
   - **Mode**: `Transaction` 선택
   - **Connection string** 복사 (URI 형식)

예시:
```
postgresql://postgres.[project-ref]:[YOUR-PASSWORD]@aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres
```

### 4. 환경 변수 설정

프로젝트 `.env` 파일을 다음과 같이 수정:

```env
# Supabase PostgreSQL Connection
DATABASE_URL="postgresql://postgres.[project-ref]:[YOUR-PASSWORD]@aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres?pgbouncer=true"

# Direct Connection (for migrations)
DIRECT_URL="postgresql://postgres.[project-ref]:[YOUR-PASSWORD]@aws-0-ap-northeast-2.pooler.supabase.com:5432/postgres"
```

**중요**:
- `[project-ref]`는 실제 프로젝트 참조 ID로 변경
- `[YOUR-PASSWORD]`는 2단계에서 설정한 비밀번호로 변경
- Connection pooling용 포트: `6543`
- Direct connection용 포트: `5432`

### 5. Prisma 스키마 업데이트

`prisma/schema.prisma` 파일 수정:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

### 6. 데이터베이스 마이그레이션 실행

터미널에서 다음 명령어 실행:

```bash
cd C:\Users\swjeo\moduui-solar-platform\citizen-solar-investment

# Prisma 클라이언트 생성
npm run db:generate

# 마이그레이션 실행
npm run db:migrate

# (선택) 시드 데이터 추가
npm run db:seed
```

### 7. 연결 확인

```bash
# Prisma Studio로 데이터베이스 확인
npm run db:studio
```

브라우저에서 `http://localhost:5555`가 열리고 데이터베이스 테이블을 확인할 수 있습니다.

## Supabase 무료 플랜 제한사항

- **Database size**: 500MB
- **API requests**: Unlimited
- **Auth users**: Unlimited
- **Storage**: 1GB
- **Bandwidth**: 2GB

개발 단계에서는 충분하며, 나중에 유료 플랜으로 업그레이드 가능합니다.

## 추가 기능

Supabase는 PostgreSQL 외에도 다음 기능을 제공합니다:
- 🔐 **Authentication**: 사용자 인증 시스템
- 📦 **Storage**: 파일 저장소
- ⚡ **Realtime**: 실시간 데이터 동기화
- 🔒 **Row Level Security**: 행 수준 보안

## 로컬 개발 팁

개발 중에는 Supabase를 사용하고, 프로덕션 배포 시에는:
1. Supabase 프로덕션 프로젝트 생성
2. 환경변수를 프로덕션 연결 정보로 변경
3. 마이그레이션 실행

## 문제 해결

### 연결 오류 발생 시
1. 방화벽에서 포트 5432, 6543 허용
2. DATABASE_URL의 비밀번호에 특수문자가 있다면 URL 인코딩 필요
3. Supabase 대시보드에서 프로젝트가 "Active" 상태인지 확인

### 마이그레이션 오류 시
- `DIRECT_URL` 사용 (포트 5432)
- Connection pooler는 마이그레이션에 사용할 수 없음

---

**설정을 완료하면 이 파일을 `.gitignore`에 추가하거나 삭제해도 됩니다.**

다음 명령어로 프로젝트를 시작하세요:
```bash
npm run dev
```
