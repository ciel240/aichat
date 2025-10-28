'use client';

import React from 'react';
import MarkdownRenderer from './MarkdownRenderer';

interface StreamingMarkdownRendererProps {
  content: string;
  className?: string;
}

export default function StreamingMarkdownRenderer({ content, className = '' }: StreamingMarkdownRendererProps) {
  // 스트리밍 중인 내용을 분석하여 완성된 마크다운 블록과 미완성 부분을 분리
  const parseStreamingContent = (text: string) => {
    const lines = text.split('\n');
    const completedBlocks: string[] = [];
    let currentBlock = '';
    let inCodeBlock = false;
    let codeBlockLanguage = '';
    let pendingText = '';
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // 코드 블록 시작 감지
      if (line.startsWith('```') && !inCodeBlock) {
        // 이전 텍스트가 있으면 완성된 블록으로 추가
        if (currentBlock.trim()) {
          completedBlocks.push(currentBlock.trim());
          currentBlock = '';
        }
        
        inCodeBlock = true;
        codeBlockLanguage = line.slice(3).trim();
        currentBlock = line + '\n';
        continue;
      }
      
      // 코드 블록 끝 감지
      if (line.startsWith('```') && inCodeBlock) {
        currentBlock += line + '\n';
        completedBlocks.push(currentBlock.trim());
        currentBlock = '';
        inCodeBlock = false;
        codeBlockLanguage = '';
        continue;
      }
      
      // 코드 블록 내부
      if (inCodeBlock) {
        currentBlock += line + '\n';
        continue;
      }
      
      // 일반 텍스트 처리
      currentBlock += line + '\n';
      
      // 완성된 문단 감지 (빈 줄로 구분)
      if (line.trim() === '' && currentBlock.trim()) {
        completedBlocks.push(currentBlock.trim());
        currentBlock = '';
      }
    }
    
    // 남은 내용 처리
    if (currentBlock.trim()) {
      if (inCodeBlock) {
        // 미완성 코드 블록
        pendingText = currentBlock;
      } else {
        // 미완성 텍스트 블록
        pendingText = currentBlock;
      }
    }
    
    return {
      completedBlocks,
      pendingText: pendingText.trim()
    };
  };

  const { completedBlocks, pendingText } = parseStreamingContent(content);

  return (
    <div className={`streaming-markdown ${className}`}>
      {/* 완성된 마크다운 블록들 렌더링 */}
      {completedBlocks.map((block, index) => (
        <MarkdownRenderer key={`completed-${index}`} content={block} />
      ))}
      
      {/* 미완성 텍스트 표시 */}
      {pendingText && (
        <div className="pending-content">
          <MarkdownRenderer content={pendingText} />
          <span className="inline-block w-2 h-4 bg-blue-600 dark:bg-blue-400 ml-1 animate-pulse"></span>
        </div>
      )}
    </div>
  );
}
