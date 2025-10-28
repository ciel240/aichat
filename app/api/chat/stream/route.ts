import { GoogleGenAI } from '@google/genai';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { message, history } = await request.json();

    if (!message) {
      return new Response('Message is required', { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response('GEMINI_API_KEY is not configured', { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // Convert Message format to Google GenAI Content format
    const historyContent = history && history.length > 0 
      ? history
          .filter(msg => msg.role === 'user' || msg.role === 'assistant')
          .map(msg => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }]
          }))
      : [];

    // Create a chat session with the specified model and history
    const chat = ai.chats.create({
      model: 'gemini-2.0-flash-001',
      config: {
        temperature: 0.7,
        maxOutputTokens: 2048,
      },
      history: historyContent
    });

    // Create a readable stream for the response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const responseStream = await chat.sendMessageStream({
            message: message
          });

          for await (const chunk of responseStream) {
            if (chunk.text) {
              const data = JSON.stringify({ 
                type: 'chunk', 
                content: chunk.text 
              });
              controller.enqueue(encoder.encode(`data: ${data}\n\n`));
            }
          }

          // Send completion signal
          const completionData = JSON.stringify({ 
            type: 'complete',
            history: await chat.getHistory()
          });
          controller.enqueue(encoder.encode(`data: ${completionData}\n\n`));
          controller.close();
        } catch (error) {
          console.error('Streaming error:', error);
          const errorData = JSON.stringify({ 
            type: 'error', 
            message: 'Failed to generate response' 
          });
          controller.enqueue(encoder.encode(`data: ${errorData}\n\n`));
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('API error:', error);
    return new Response('Internal server error', { status: 500 });
  }
}
