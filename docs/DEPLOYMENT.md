# 배포 가이드

모두의 태양광 플랫폼의 배포 방법을 설명합니다.

## 배포 스택

- **Frontend/Backend**: Next.js 15 (App Router)
- **Database**: Supabase PostgreSQL
- **Hosting**: Vercel (권장)
- **CI/CD**: GitHub Actions

## Vercel 배포 (권장)

### 1. Vercel 계정 및 프로젝트 설정

1. [Vercel](https://vercel.com)에서 GitHub 계정으로 로그인
2. "New Project" 클릭
3. GitHub 저장소 선택 및 Import

### 2. 환경 변수 설정

Vercel 프로젝트 설정에서 다음 환경 변수 추가:

```env
# Supabase Database
DATABASE_URL=postgresql://postgres.[project-ref]:[password]@aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres?pgbouncer=true
DIRECT_URL=postgresql://postgres.[project-ref]:[password]@aws-0-ap-northeast-2.pooler.supabase.com:5432/postgres

# Application
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app

# JWT & Encryption
JWT_SECRET=your-super-secret-jwt-key-here
ENCRYPTION_KEY=your-32-character-encryption-key
```

### 3. 빌드 설정

Vercel은 Next.js를 자동으로 감지하므로 별도 설정이 필요 없습니다.

**Build Command**: `npm run build`
**Output Directory**: `.next`
**Install Command**: `npm install`

### 4. 배포

#### 자동 배포 (권장)
- `main` 브랜치에 push하면 프로덕션 자동 배포
- `develop` 브랜치에 push하면 프리뷰 배포
- Pull Request 생성 시 자동 프리뷰 배포

#### 수동 배포
```bash
# Vercel CLI 설치
npm install -g vercel

# 로그인
vercel login

# 프리뷰 배포
vercel

# 프로덕션 배포
vercel --prod
```

## GitHub Actions CI/CD

### 필요한 GitHub Secrets

Repository Settings > Secrets and variables > Actions에서 설정:

```
VERCEL_TOKEN           # Vercel 계정 토큰
VERCEL_ORG_ID          # Vercel Organization ID
VERCEL_PROJECT_ID      # Vercel Project ID
```

### 토큰 발급 방법

1. **Vercel Token**:
   - Vercel 대시보드 > Account Settings > Tokens
   - "Create Token" 클릭

2. **Organization ID & Project ID**:
   ```bash
   # 프로젝트 루트에서 실행
   vercel link
   # .vercel/project.json 파일에서 확인
   ```

## 데이터베이스 마이그레이션

### 프로덕션 배포 전

```bash
# Supabase 연결 확인
npx prisma db pull

# 마이그레이션 생성
npx prisma migrate dev --name init

# 프로덕션에 적용
npx prisma migrate deploy
```

### Vercel에서 자동 마이그레이션 (선택사항)

`package.json`의 build 스크립트 수정:
```json
{
  "scripts": {
    "build": "prisma generate && prisma migrate deploy && next build"
  }
}
```

## 커스텀 도메인 설정

1. Vercel 프로젝트 > Settings > Domains
2. 도메인 추가
3. DNS 레코드 설정 (Vercel이 자동 안내)

## 모니터링

### Vercel Analytics
- 자동으로 활성화됨
- 페이지 로딩 속도, 방문자 통계 확인

### Sentry (선택사항)

```bash
npm install @sentry/nextjs
npx @sentry/wizard@latest -i nextjs
```

환경 변수 추가:
```env
NEXT_PUBLIC_SENTRY_DSN=your-sentry-dsn
```

## 문제 해결

### 빌드 실패 시

1. **Prisma 관련 오류**:
   ```bash
   # 로컬에서 테스트
   npm run build

   # Prisma Client 재생성
   npx prisma generate
   ```

2. **환경 변수 오류**:
   - Vercel 대시보드에서 환경 변수 확인
   - `DIRECT_URL` 누락 여부 확인

3. **타입 에러**:
   ```bash
   # next.config.ts에서 임시로 비활성화됨
   # 배포 전 타입 에러 수정 권장
   npm run lint
   ```

### 배포 후 데이터베이스 연결 실패

1. Supabase 프로젝트가 활성 상태인지 확인
2. Connection Pooling 설정 확인
3. IP 허용 목록 확인 (Supabase는 기본적으로 모든 IP 허용)

## 성능 최적화

### 이미지 최적화
```tsx
import Image from 'next/image'

<Image
  src="/solar-panel.jpg"
  alt="태양광 패널"
  width={800}
  height={600}
  priority // 중요 이미지
/>
```

### 캐싱 전략
```tsx
// app/api/projects/route.ts
export const revalidate = 3600 // 1시간 캐싱
```

### Edge Runtime (선택사항)
```tsx
export const runtime = 'edge'
```

## 백업 및 복구

### Supabase 백업
- Supabase는 자동 백업 제공 (Pro 플랜 이상)
- 수동 백업: Supabase Dashboard > Database > Backups

### Vercel 배포 롤백
```bash
# 이전 배포로 롤백
vercel rollback
```

## 보안 체크리스트

- [ ] 환경 변수에 실제 키 설정 (예시 값 사용 금지)
- [ ] `.env` 파일이 `.gitignore`에 포함되어 있는지 확인
- [ ] Supabase Row Level Security (RLS) 설정
- [ ] CORS 설정 확인
- [ ] Rate Limiting 설정 (Vercel Edge Config 또는 Upstash)

## 유용한 링크

- [Vercel 문서](https://vercel.com/docs)
- [Supabase 문서](https://supabase.com/docs)
- [Next.js 배포 가이드](https://nextjs.org/docs/deployment)
- [Prisma 프로덕션 베스트 프랙티스](https://www.prisma.io/docs/guides/performance-and-optimization/connection-management)
