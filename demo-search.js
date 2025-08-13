#!/usr/bin/env node

// 데모용 검색 함수 (실제 네이버 API가 없으므로 모의 데이터 사용)
async function demoSearchNaverShopping(query, maxResults = 10) {
  console.log(`🛍️  네이버 쇼핑 최저가 검색 (데모 모드)`);
  console.log(`🔎 검색어: ${query}`);
  console.log('');
  console.log(`🔍 "${query}" 검색 중...`);
  
  // 검색 시뮬레이션
  await new Promise(resolve => setTimeout(resolve, 1500));

  // 상품별 모의 데이터
  const mockData = {
    '새우깡': [
      { title: '농심 새우깡 90g', price: '1,200원', rawPrice: 1200, mall: '이마트24', link: 'https://shopping.naver.com/product1' },
      { title: '농심 새우깡 90g x 20봉', price: '22,900원', rawPrice: 22900, mall: '쿠팡', link: 'https://shopping.naver.com/product2' },
      { title: '새우깡 대용량팩 400g', price: '4,980원', rawPrice: 4980, mall: 'GS25', link: 'https://shopping.naver.com/product3' },
      { title: '농심 새우깡 오리지널 90g x 12개', price: '13,500원', rawPrice: 13500, mall: '롯데마트', link: 'https://shopping.naver.com/product4' },
      { title: '새우깡 매운맛 85g', price: '1,350원', rawPrice: 1350, mall: 'CU', link: 'https://shopping.naver.com/product5' },
    ],
    '아이폰': [
      { title: 'iPhone 15 128GB', price: '1,250,000원', rawPrice: 1250000, mall: '애플스토어', link: 'https://shopping.naver.com/iphone1' },
      { title: 'iPhone 15 Pro 256GB', price: '1,550,000원', rawPrice: 1550000, mall: 'KT', link: 'https://shopping.naver.com/iphone2' },
      { title: 'iPhone 14 128GB (리퍼)', price: '980,000원', rawPrice: 980000, mall: '11번가', link: 'https://shopping.naver.com/iphone3' },
      { title: 'iPhone 15 Plus 128GB', price: '1,350,000원', rawPrice: 1350000, mall: 'SKT', link: 'https://shopping.naver.com/iphone4' },
    ],
    '노트북': [
      { title: 'LG그램 15인치 i5', price: '1,290,000원', rawPrice: 1290000, mall: 'LG전자', link: 'https://shopping.naver.com/laptop1' },
      { title: '삼성 갤럭시북3 Pro', price: '1,450,000원', rawPrice: 1450000, mall: '삼성스토어', link: 'https://shopping.naver.com/laptop2' },
      { title: '맥북 에어 M2', price: '1,590,000원', rawPrice: 1590000, mall: '애플스토어', link: 'https://shopping.naver.com/laptop3' },
      { title: 'HP 파빌리온 15', price: '850,000원', rawPrice: 850000, mall: 'HP코리아', link: 'https://shopping.naver.com/laptop4' },
    ]
  };

  // 검색어에 맞는 데이터 찾기
  let results = [];
  for (const [key, products] of Object.entries(mockData)) {
    if (query.includes(key) || key.includes(query)) {
      results = products;
      break;
    }
  }

  // 기본 결과가 없으면 일반적인 상품 생성
  if (results.length === 0) {
    results = [
      { title: `${query} 기본형`, price: '15,900원', rawPrice: 15900, mall: '네이버스토어', link: 'https://shopping.naver.com/default1' },
      { title: `${query} 프리미엄`, price: '29,900원', rawPrice: 29900, mall: '쿠팡', link: 'https://shopping.naver.com/default2' },
      { title: `${query} 대용량`, price: '45,000원', rawPrice: 45000, mall: '11번가', link: 'https://shopping.naver.com/default3' },
    ];
  }

  // 최대 결과 수만큼 자르고 가격순 정렬
  results = results.slice(0, maxResults);
  results.sort((a, b) => a.rawPrice - b.rawPrice);

  // 결과 출력
  console.log('📊 검색 결과:');
  console.log('='.repeat(50));
  
  if (results.length > 0) {
    results.forEach((item, index) => {
      console.log(`${index + 1}. ${item.title}`);
      console.log(`   💰 가격: ${item.price}`);
      console.log(`   🏪 판매처: ${item.mall}`);
      console.log(`   🔗 링크: ${item.link}`);
      console.log('');
    });
    console.log(`✅ 총 ${results.length}개의 상품을 찾았습니다 (가격순 정렬).`);
    console.log('💡 이는 데모 데이터입니다. 실제 서비스에서는 네이버 쇼핑 API를 사용합니다.');
  } else {
    console.log(`❌ "${query}"에 대한 검색 결과가 없습니다.`);
  }
}

// 명령줄 인수로 검색어 받기
const query = process.argv[2] || '새우깡';
demoSearchNaverShopping(query);