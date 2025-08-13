# Naver Shopping MCP Server

네이버 쇼핑에서 상품의 최저가를 검색하는 MCP 서버입니다.

## 기능

- 네이버 쇼핑에서 상품 검색
- 가격 기준으로 정렬된 결과 제공
- 상품명, 가격, 판매처, 링크 정보 제공

## 설치

```bash
npm install
```

## 사용법

### Claude Desktop에서 사용

1. Claude Desktop의 설정 파일에 다음을 추가:

```json
{
  "mcpServers": {
    "naver-shopping": {
      "command": "node",
      "args": ["D:/project/vibe_MCP/src/index.js"],
      "cwd": "D:/project/vibe_MCP"
    }
  }
}
```

2. Claude Desktop을 재시작

3. 다음과 같이 사용:
   - "아이폰 15 최저가 검색해줘"
   - "노트북 가격 비교해줘"

### 직접 실행

```bash
npm start
```

## 도구

### search_naver_shopping

네이버 쇼핑에서 상품을 검색합니다.

**매개변수:**
- `query` (필수): 검색할 상품명
- `maxResults` (선택): 최대 결과 수 (기본값: 10)

## 주의사항

- 웹 스크래핑을 사용하므로 네이버의 구조 변경 시 동작하지 않을 수 있습니다
- 과도한 요청은 IP 차단을 일으킬 수 있으니 적절히 사용하세요
- 상업적 이용 시 네이버의 이용약관을 확인하세요