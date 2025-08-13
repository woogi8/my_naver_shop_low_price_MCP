#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import fetch from 'node-fetch';
import * as cheerio from 'cheerio';

class NaverShoppingMCP {
  constructor() {
    this.server = new Server(
      {
        name: 'naver-shopping-mcp',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
  }

  setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'search_naver_shopping',
            description: '네이버 쇼핑에서 상품을 검색하고 최저가 정보를 가져옵니다',
            inputSchema: {
              type: 'object',
              properties: {
                query: {
                  type: 'string',
                  description: '검색할 상품명',
                },
                maxResults: {
                  type: 'number',
                  description: '최대 결과 수 (기본값: 10)',
                  default: 10,
                },
              },
              required: ['query'],
            },
          },
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      if (name === 'search_naver_shopping') {
        return await this.searchNaverShopping(args.query, args.maxResults || 10);
      }

      throw new Error(`Unknown tool: ${name}`);
    });
  }

  async searchNaverShopping(query, maxResults) {
    try {
      const encodedQuery = encodeURIComponent(query);
      const url = `https://search.shopping.naver.com/search/all?query=${encodedQuery}&sort=price_asc`;
      
      console.error(`Searching for: ${query} at ${url}`);
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'ko-KR,ko;q=0.8,en-US;q=0.5,en;q=0.3',
          'Accept-Encoding': 'gzip, deflate, br',
          'Referer': 'https://shopping.naver.com/',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const html = await response.text();
      const $ = cheerio.load(html);
      const results = [];

      // 네이버 쇼핑 상품 정보 추출
      $('div.product_item, div[data-nclick*="product"]').each((index, element) => {
        if (results.length >= maxResults) return false;

        const $item = $(element);
        const title = $item.find('a.product_title, .product_name a').text().trim();
        const priceText = $item.find('.price, .price_num, .price_area .price').first().text().trim();
        const link = $item.find('a').first().attr('href');
        const image = $item.find('img').first().attr('src');
        const mall = $item.find('.product_mall, .mall_name').text().trim();

        if (title && priceText) {
          // 가격에서 숫자만 추출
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

      // 가격 순으로 정렬
      results.sort((a, b) => {
        if (!a.rawPrice) return 1;
        if (!b.rawPrice) return -1;
        return a.rawPrice - b.rawPrice;
      });

      const resultText = results.length > 0 
        ? `"${query}" 검색 결과 (${results.length}개):\n\n` +
          results.map((item, index) => 
            `${index + 1}. ${item.title}\n` +
            `   💰 가격: ${item.price}\n` +
            `   🏪 판매처: ${item.mall}\n` +
            `   🔗 링크: ${item.link || '정보 없음'}\n`
          ).join('\n')
        : `"${query}"에 대한 검색 결과가 없습니다.`;

      return {
        content: [
          {
            type: 'text',
            text: resultText,
          },
        ],
      };
    } catch (error) {
      console.error('Search error:', error);
      return {
        content: [
          {
            type: 'text',
            text: `검색 중 오류가 발생했습니다: ${error.message}`,
          },
        ],
      };
    }
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Naver Shopping MCP Server running on stdio');
  }
}

const server = new NaverShoppingMCP();
server.run().catch(console.error);