#!/usr/bin/env node
import { spawn } from 'child_process';
import { createReadStream, createWriteStream } from 'fs';
import readline from 'readline';

class MCPTestClient {
  constructor() {
    this.process = null;
    this.messageId = 1;
  }

  async start() {
    console.log('🚀 네이버 쇼핑 MCP 테스트 클라이언트 시작');
    
    this.process = spawn('node', ['src/index.js'], {
      cwd: process.cwd(),
      stdio: ['pipe', 'pipe', 'inherit']
    });

    // 초기화 메시지 전송
    await this.sendMessage({
      jsonrpc: "2.0",
      id: this.messageId++,
      method: "initialize",
      params: {
        protocolVersion: "2024-11-05",
        capabilities: {},
        clientInfo: {
          name: "test-client",
          version: "1.0.0"
        }
      }
    });

    // initialized 알림 전송
    await this.sendMessage({
      jsonrpc: "2.0",
      method: "notifications/initialized"
    });

    console.log('✅ MCP 서버 초기화 완료');
    console.log('');
    
    // 사용 가능한 도구 목록 가져오기
    await this.listTools();
    
    this.startInteractiveMode();
  }

  async sendMessage(message) {
    return new Promise((resolve, reject) => {
      const jsonMessage = JSON.stringify(message) + '\n';
      this.process.stdin.write(jsonMessage);
      
      // 응답 대기
      const timeout = setTimeout(() => {
        reject(new Error('Timeout'));
      }, 5000);
      
      const onData = (data) => {
        clearTimeout(timeout);
        this.process.stdout.off('data', onData);
        try {
          const response = JSON.parse(data.toString().trim());
          resolve(response);
        } catch (e) {
          reject(e);
        }
      };
      
      this.process.stdout.on('data', onData);
    });
  }

  async listTools() {
    try {
      const response = await this.sendMessage({
        jsonrpc: "2.0",
        id: this.messageId++,
        method: "tools/list"
      });
      
      console.log('📋 사용 가능한 도구:');
      response.result.tools.forEach(tool => {
        console.log(`  - ${tool.name}: ${tool.description}`);
      });
      console.log('');
    } catch (error) {
      console.error('도구 목록 가져오기 실패:', error.message);
    }
  }

  async searchProduct(query, maxResults = 10) {
    try {
      console.log(`🔍 "${query}" 검색 중...`);
      
      const response = await this.sendMessage({
        jsonrpc: "2.0",
        id: this.messageId++,
        method: "tools/call",
        params: {
          name: "search_naver_shopping",
          arguments: {
            query: query,
            maxResults: maxResults
          }
        }
      });

      if (response.result && response.result.content) {
        console.log('\n📊 검색 결과:');
        console.log(response.result.content[0].text);
      } else {
        console.log('❌ 검색 결과를 가져올 수 없습니다.');
      }
    } catch (error) {
      console.error('검색 실패:', error.message);
    }
  }

  startInteractiveMode() {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    console.log('💬 상호작용 모드 시작');
    console.log('사용법:');
    console.log('  - 상품명 입력: 새우깡, 아이폰 등');
    console.log('  - "exit" 또는 "quit": 종료');
    console.log('  - "help": 도움말');
    console.log('');

    const askQuestion = () => {
      rl.question('🛍️  검색할 상품을 입력하세요: ', async (input) => {
        const trimmed = input.trim();
        
        if (trimmed === 'exit' || trimmed === 'quit') {
          console.log('👋 종료합니다.');
          this.process.kill();
          rl.close();
          return;
        }
        
        if (trimmed === 'help') {
          console.log('💡 도움말:');
          console.log('  - 아무 상품명이나 입력하면 네이버 쇼핑에서 최저가를 검색합니다');
          console.log('  - 예: "새우깡", "아이폰 15", "삼성 노트북" 등');
          console.log('');
          askQuestion();
          return;
        }
        
        if (trimmed) {
          await this.searchProduct(trimmed);
        }
        
        console.log('');
        askQuestion();
      });
    };

    askQuestion();
  }
}

// 실행
const client = new MCPTestClient();
client.start().catch(console.error);