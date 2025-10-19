# 투자 신청 기능 완성도 개선 작업 목록

## 현재 상태
- ✅ 기본 투자 신청 폼 UI 구현
- ✅ API 엔드포인트 (`/api/projects/apply`) 구현
- ✅ 데이터베이스 연동 (Supabase + Prisma)
- ✅ 가상계좌 발급 로직 구현 (mock)
- ✅ 브랜딩 업데이트 (모두의 태양광)
- ✅ UI 버그 수정 (입력 필드 클릭 시 사라지는 문제)

---

## 🔴 High Priority - 보안 및 운영 필수 사항

### 1. 보안 강화
- [ ] **주민등록번호 암호화 구현**
  - 파일: `src/app/api/projects/apply/route.ts:100`
  - 현재: `residentNumberEncrypted: residentNumber` (평문 저장)
  - 필요: AES-256 또는 bcrypt를 사용한 암호화
  - 참고: 개인정보보호법 준수 필수

- [ ] **비밀번호 해싱 구현**
  - 파일: `src/app/api/projects/apply/route.ts:87`
  - 현재: `passwordHash: 'temp'`
  - 필요: bcrypt 또는 argon2 사용

- [ ] **환경변수 보안**
  - `.env` 파일을 `.gitignore`에 추가 확인
  - 프로덕션 환경에서 별도 환경변수 관리
  - 데이터베이스 비밀번호 rotation 계획

### 2. 본인인증 API 연동
- [ ] **실제 본인인증 서비스 연동**
  - 파일: `src/app/api/projects/apply/route.ts:70`
  - 현재: `// TODO: 본인인증 확인 로직 추가`
  - 옵션: PASS 인증, NICE 신용평가정보, 카카오 인증 등
  - 구현 내용:
    - 본인인증 요청 API
    - 인증 결과 검증
    - 중복 인증 방지

- [ ] **휴대폰 번호 검증**
  - SMS 인증번호 발송
  - 인증번호 확인
  - 인증 이력 저장 (VerificationCode 모델 활용)

### 3. 결제/가상계좌 연동
- [ ] **실제 PG사 가상계좌 API 연동**
  - 파일: `src/app/api/projects/apply/route.ts:142`
  - 현재: 임시 가상계좌 번호 생성
  - PG사 선택 (예: 나이스페이먼츠, 토스페이먼츠, KG이니시스)
  - 구현 내용:
    - 가상계좌 발급 API 호출
    - Webhook 설정 (입금 확인)
    - 입금 완료 시 Investment 상태 업데이트

- [ ] **입금 확인 Webhook 구현**
  - 새 파일: `src/app/api/webhooks/payment/route.ts`
  - 입금 완료 시 `VirtualAccount.isDeposited = true` 업데이트
  - `Investment.status`를 `DEPOSIT_COMPLETE`로 변경
  - 이메일/SMS 알림 발송

### 4. 인증 및 세션 관리
- [ ] **사용자 인증 시스템 구현**
  - 현재: 임시 User 생성 (`temp_${Date.now()}@temp.com`)
  - 필요: 실제 회원가입/로그인 플로우
  - 구현 옵션:
    - NextAuth.js 사용
    - JWT 토큰 기반 인증
    - 세션 쿠키 관리

- [ ] **로그인/비로그인 사용자 분리**
  - 로그인 사용자: 기존 회원 정보 불러오기
  - 비로그인 사용자: 신규 회원가입과 투자신청 동시 진행

---

## 🟡 Medium Priority - 사용자 경험 개선

### 5. 투자 신청 완료 페이지
- [ ] **신청 완료 페이지 생성**
  - 새 파일: `src/app/projects/apply/success/page.tsx`
  - 표시 내용:
    - 신청 완료 메시지
    - 투자 정보 요약 (금액, 예상 수익)
    - 가상계좌 정보 (은행, 계좌번호, 입금액, 만료일)
    - 다음 단계 안내
    - 마이페이지 링크

- [ ] **신청 후 리다이렉트 처리**
  - 파일: `src/app/projects/apply/page.tsx`
  - `handleSubmit` 성공 시 `/projects/apply/success?investmentId=xxx`로 이동

### 6. 폼 검증 강화
- [ ] **실시간 입력 검증**
  - 파일: `src/app/projects/apply/page.tsx`
  - 주민등록번호 형식 검증 (YYMMDD-XXXXXXX)
  - 휴대폰 번호 형식 검증 (010-XXXX-XXXX)
  - 계좌번호 형식 검증 (은행별 자릿수)
  - 이름 유효성 검증 (한글, 2-5자)

- [ ] **에러 메시지 개선**
  - 각 필드별 구체적인 에러 메시지
  - 에러 발생 시 해당 필드로 스크롤
  - 에러 상태 시각적 표시 (빨간색 테두리 등)

### 7. 계좌 검증
- [ ] **계좌 실명 확인 API 연동**
  - 금융결제원 오픈뱅킹 API 또는 은행 API
  - 입력한 이름과 계좌 명의자 일치 확인
  - 검증 결과를 Investment.applicationData에 저장

### 8. 알림 시스템
- [ ] **이메일 알림 구현**
  - 신청 완료 시
  - 입금 확인 시
  - 심사 완료 시
  - 월별 배당금 지급 시

- [ ] **SMS 알림 구현**
  - 가상계좌 발급 시
  - 입금 확인 시
  - 중요 공지사항 시

### 9. 프로젝트 선택 기능
- [ ] **실제 프로젝트 ID 전달**
  - 파일: `src/app/api/projects/apply/route.ts:126`
  - 현재: `projectId: projectId || 'default-project-id'`
  - 프로젝트 목록 페이지에서 선택하여 넘어오도록 구현
  - URL 파라미터로 projectId 전달

- [ ] **프로젝트 정보 표시**
  - 투자 신청 페이지 상단에 선택한 프로젝트 정보 표시
  - 프로젝트명, 위치, 용량, 예상 수익률 등

---

## 🟢 Technical Debt - 기술 부채 해결

### 10. 코드 리팩토링
- [ ] **Prisma Client 인스턴스 관리**
  - 파일: `src/app/api/projects/apply/route.ts:4`
  - 현재: 매번 새로운 PrismaClient 생성
  - 개선: 싱글톤 패턴으로 변경
  - 새 파일: `src/lib/prisma.ts`

```typescript
// src/lib/prisma.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = global as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

- [ ] **API 응답 타입 정의**
  - 새 파일: `src/types/api.ts`
  - 투자 신청 요청/응답 타입 정의
  - 타입 안정성 확보

- [ ] **상수 분리**
  - 새 파일: `src/constants/investment.ts`
  - 고정 출자금 (100,000원)
  - 최소 투자금액 (1,000,000원)
  - 기본 수익률 (7%)

### 11. 에러 처리 개선
- [ ] **에러 로깅 시스템**
  - Sentry 또는 LogRocket 연동
  - 프로덕션 에러 모니터링
  - 에러 알림 설정

- [ ] **사용자 친화적 에러 메시지**
  - 파일: `src/app/api/projects/apply/route.ts:172`
  - 현재: 일반적인 에러 메시지
  - 개선: 에러 유형별 구체적 메시지

### 12. 성능 최적화
- [ ] **폼 컴포넌트 분리**
  - 파일: `src/app/projects/apply/page.tsx`
  - 현재: 하나의 큰 컴포넌트
  - 개선: 섹션별로 컴포넌트 분리
    - `PersonalInfoForm.tsx`
    - `InvestmentAmountForm.tsx`
    - `BankAccountForm.tsx`
    - `AdditionalInfoForm.tsx`

- [ ] **이미지 최적화**
  - Next.js Image 컴포넌트 활용
  - 로고 및 아이콘 최적화

### 13. Prisma 경고 해결
- [ ] **Edge Runtime 경고 해결**
  - 현재 경고: "In order to run Prisma Client on edge runtime..."
  - 옵션 1: Prisma Accelerate 사용
  - 옵션 2: Driver Adapters 사용
  - 현재는 기능에 영향 없으나 향후 고려

---

## 🔵 Testing & Documentation

### 14. 테스트 작성
- [ ] **API 엔드포인트 테스트**
  - Jest + Supertest 설정
  - `/api/projects/apply` 유닛 테스트
    - 성공 케이스
    - 필수 필드 누락
    - 최소 금액 미달
    - 계좌 정보 누락

- [ ] **E2E 테스트**
  - Playwright 또는 Cypress 설정
  - 투자 신청 전체 플로우 테스트
  - 폼 입력 → 제출 → 완료 페이지

- [ ] **폼 검증 테스트**
  - React Testing Library
  - 입력 필드 검증 로직 테스트

### 15. 문서화
- [ ] **API 문서 작성**
  - 새 파일: `docs/API.md`
  - 엔드포인트 명세
  - 요청/응답 예시
  - 에러 코드 정의

- [ ] **코드 주석 추가**
  - JSDoc 형식으로 함수 설명
  - 복잡한 로직에 대한 설명 추가

- [ ] **사용자 가이드 작성**
  - 투자 신청 프로세스 안내
  - FAQ 작성
  - 문제 해결 가이드

---

## 🎯 Additional Features (Optional)

### 16. 관리자 기능
- [ ] **투자 신청 관리 대시보드**
  - 신청 목록 조회
  - 상태별 필터링
  - 상세 정보 조회
  - 승인/거부 처리

- [ ] **입금 확인 관리**
  - 가상계좌별 입금 현황
  - 수동 입금 확인 기능
  - 미입금 투자자 알림

### 17. 추천인 및 쿠폰 시스템
- [ ] **추천인 코드 검증**
  - 파일: `src/app/api/projects/apply/route.ts:134`
  - 현재: 단순 저장만
  - 구현: 실제 추천인 존재 확인
  - 추천인 리워드 적립

- [ ] **쿠폰 시스템**
  - Coupon 모델 생성
  - 쿠폰 코드 검증
  - 할인/보너스 적용 로직

### 18. 중복 신청 방지
- [ ] **주민등록번호 기반 중복 확인**
  - 동일 주민등록번호로 이미 신청한 경우 방지
  - 동일 프로젝트 중복 투자 정책 정의

- [ ] **Rate Limiting**
  - IP 기반 요청 제한
  - DDoS 방어
  - next-rate-limit 또는 upstash/ratelimit 사용

### 19. 데이터 분석
- [ ] **투자 신청 통계**
  - 일별/월별 신청 건수
  - 평균 투자 금액
  - 유입 경로 분석

- [ ] **전환율 추적**
  - 페이지 방문 → 신청 완료 전환율
  - 단계별 이탈률 분석

---

## 📋 작업 우선순위 요약

### Phase 1 (즉시 착수) - 보안 필수
1. 주민등록번호 암호화
2. 환경변수 보안 확인
3. 본인인증 API 연동 준비

### Phase 2 (1-2주 내) - 기본 기능 완성
4. 투자 신청 완료 페이지
5. 폼 검증 강화
6. 에러 메시지 개선
7. PrismaClient 싱글톤 리팩토링

### Phase 3 (2-4주 내) - 운영 준비
8. 실제 PG사 연동
9. 입금 확인 Webhook
10. 이메일/SMS 알림
11. 관리자 대시보드

### Phase 4 (1-2개월 내) - 완성도 향상
12. 추천인/쿠폰 시스템
13. 데이터 분석
14. E2E 테스트
15. 성능 최적화

---

## 🔗 관련 파일 참조

### 주요 수정 대상 파일
- `src/app/projects/apply/page.tsx` - 투자 신청 폼
- `src/app/api/projects/apply/route.ts` - 투자 신청 API
- `prisma/schema.prisma` - 데이터베이스 스키마

### 생성 필요 파일
- `src/app/projects/apply/success/page.tsx` - 신청 완료 페이지
- `src/app/api/webhooks/payment/route.ts` - 입금 확인 webhook
- `src/lib/prisma.ts` - Prisma 싱글톤
- `src/lib/encryption.ts` - 암호화 유틸리티
- `src/constants/investment.ts` - 투자 관련 상수
- `src/types/api.ts` - API 타입 정의

---

**마지막 업데이트**: 2025-10-17
**프로젝트 경로**: `C:\Users\swjeo\moduui-solar-platform\citizen-solar-investment`
