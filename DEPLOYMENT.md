# MongoDB Atlas + Vercel 배포 가이드

## 1. MongoDB Atlas 설정

1. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) 가입 후 **무료 클러스터(M0)** 생성
2. **Database Access** → 사용자 생성 (비밀번호 저장)
3. **Network Access** → `0.0.0.0/0` 허용 (Vercel 서버리스 IP 대역용)
4. **Connect** → **Drivers** → 연결 문자열 복사

```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/shopping-mall?retryWrites=true&w=majority
```

> `<password>`에 특수문자가 있으면 URL 인코딩 필요

---

## 2. GitHub에 코드 올리기

```bash
cd shopping-mall-demo
git init
git add .
git commit -m "Prepare for Vercel deployment"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/shopping-mall-demo.git
git push -u origin main
```

---

## 3. Vercel 프로젝트 생성

1. [Vercel](https://vercel.com) 로그인 → **Add New Project**
2. GitHub 저장소 연결
3. **Root Directory**: `shopping-mall-demo` (저장소 루트면 비워둠)
4. Framework Preset: **Other** (vercel.json 사용)
5. 아래 환경 변수 입력 후 **Deploy**

---

## 4. Vercel 환경 변수

### 서버 (Runtime)

| 변수 | 설명 | 예시 |
|------|------|------|
| `MONGODB_URI` | Atlas 연결 문자열 | `mongodb+srv://...` |
| `JWT_SECRET` | JWT 서명 키 (랜덤 긴 문자열) | `your-production-secret` |
| `JWT_EXPIRES_IN` | 토큰 만료 | `7d` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary | 콘솔에서 확인 |
| `CLOUDINARY_API_KEY` | Cloudinary | 콘솔에서 확인 |
| `CLOUDINARY_API_SECRET` | Cloudinary | 콘솔에서 확인 |

### 클라이언트 (Build 시 주입 — `VITE_` 접두사)

| 변수 | 설명 |
|------|------|
| `VITE_API_URL` | `/api` (같은 도메인 사용) |
| `VITE_CLOUDINARY_CLOUD_NAME` | Cloudinary |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Unsigned preset |
| `VITE_CLOUDINARY_FOLDER` | `shopping-mall/products` |
| `VITE_PORTONE_STORE_ID` | PortOne 가맹점 ID |
| `VITE_PORTONE_PG` | 운영 PG 코드 |

> `VITE_*` 변수는 **빌드 시** 반영됩니다. 변경 후 **Redeploy** 필요.

---

## 5. 배포 후 확인

- 홈: `https://<your-project>.vercel.app/`
- API 헬스: `https://<your-project>.vercel.app/api/health`
- 관리자: `https://<your-project>.vercel.app/admin`

---

## 6. PortOne (결제) 운영 설정

1. [PortOne 콘솔](https://admin.portone.io) → 배포 도메인 등록
2. `VITE_PORTONE_PG`를 테스트(`INIpayTest`)에서 **운영 PG 코드**로 변경
3. Vercel에서 Redeploy

---

## 7. 로컬 vs 배포 구조

| 환경 | 프론트 | API |
|------|--------|-----|
| 로컬 | `localhost:5173` | `localhost:5001/api` (Vite proxy) |
| Vercel | `*.vercel.app` | `*.vercel.app/api` (Serverless) |

로컬 개발은 기존과 동일:

```bash
npm run dev:server   # 터미널 1
npm run dev:client   # 터미널 2
```

---

## 8. CLI로 배포 (선택)

```bash
npm i -g vercel
vercel login
vercel link
vercel env add MONGODB_URI
# ... 나머지 환경 변수도 동일하게 추가
vercel --prod
```
