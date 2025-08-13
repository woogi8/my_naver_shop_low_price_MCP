#!/usr/bin/env node
import fetch from 'node-fetch';
import * as cheerio from 'cheerio';

async function searchNaverShopping(query, maxResults = 10) {
  try {
    const encodedQuery = encodeURIComponent(query);
    const url = `https://search.shopping.naver.com/search/all?query=${encodedQuery}&sort=price_asc`;
    
    console.log(`🔍 "${query}" 검색 중...`);
    console.log(`📍 URL: ${url}`);
    console.log('');
    
    // 요청 간격 추가
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
        'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
        'Accept-Encoding': 'gzip, deflate, br',
        'DNT': '1',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        'Sec-Fetch-User': '?1',
        'Cache-Control': 'max-age=0',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    const results = [];

    // 네이버 쇼핑 상품 정보 추출
    console.log('📄 HTML 파싱 중...');
    
    // 다양한 셀렉터로 상품 정보 추출 시도
    const selectors = [
      'div.product_item',
      'div[data-nclick*="product"]',
      '.basicList_item__0T8rh',
      '.product_list_item',
      'div[data-testid="product-item"]'
    ];

    for (const selector of selectors) {
      console.log(`🔍 셀렉터 시도: ${selector}`);
      const items = $(selector);
      console.log(`   찾은 요소 수: ${items.length}`);
      
      if (items.length > 0) {
        items.each((index, element) => {
          if (results.length >= maxResults) return false;

          const $item = $(element);
          const title = $item.find('a.product_title, .product_name a, .basicList_title__3P9Q7 a').text().trim();
          const priceText = $item.find('.price, .price_num, .price_area .price, .price_num__S2p_v').first().text().trim();
          const link = $item.find('a').first().attr('href');
          const image = $item.find('img').first().attr('src');
          const mall = $item.find('.product_mall, .mall_name, .basicList_mall__sbVax').text().trim();

          if (title && priceText) {
            const price = priceText.replace(/[^0-9]/g, '');
            const formattedPrice = price ? parseInt(price).toLocaleString() + '원' : priceText;

            results.push({
              title: title,
              price: formattedPrice,
              rawPrice: price ? parseInt(price) : null,
              mall: mall || '정보 없음',
              link: link ? (link.startsWith('http') ? link : `https://shopping.naver.com${link}`) : null,
              image: image,
            });
          }
        });
        
        if (results.length > 0) break;
      }
    }

    // 가격 순으로 정렬
    results.sort((a, b) => {
      if (!a.rawPrice) return 1;
      if (!b.rawPrice) return -1;
      return a.rawPrice - b.rawPrice;
    });

    // 결과 출력
    console.log('📊 검색 결과:');
    console.log('='.repeat(50));
    
    if (results.length > 0) {
      results.forEach((item, index) => {
        console.log(`${index + 1}. ${item.title}`);
        console.log(`   💰 가격: ${item.price}`);
        console.log(`   🏪 판매처: ${item.mall}`);
        console.log(`   🔗 링크: ${item.link || '정보 없음'}`);
        console.log('');
      });
      console.log(`✅ 총 ${results.length}개의 상품을 찾았습니다.`);
    } else {
      console.log(`❌ "${query}"에 대한 검색 결과가 없습니다.`);
      console.log('💡 다른 키워드로 검색해보세요.');
    }
    
  } catch (error) {
    console.error('❌ 검색 중 오류가 발생했습니다:', error.message);
  }
}

// 명령줄 인수로 검색어 받기
const query = process.argv[2] || '새우깡';
console.log(`🛍️  네이버 쇼핑 최저가 검색`);
console.log(`🔎 검색어: ${query}`);
console.log('');

searchNaverShopping(query);