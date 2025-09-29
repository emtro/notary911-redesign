import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ request, platform }) => {
  try {
    // Access KV namespace
    const kv = platform?.env?.KV;
    
    if (!kv) {
      return new Response(JSON.stringify({ 
        error: 'KV namespace not available',
        availableBindings: Object.keys(platform?.env || {})
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Test KV operations
    const testKey = 'test-key';
    const testValue = `Hello from KV at ${new Date().toISOString()}`;
    
    // Store a value
    await kv.put(testKey, testValue);
    
    // Retrieve the value
    const retrievedValue = await kv.get(testKey);
    
    // List some keys (optional)
    const listResult = await kv.list({ limit: 10 });
    
    return new Response(JSON.stringify({
      success: true,
      message: 'KV operations successful',
      data: {
        stored: testValue,
        retrieved: retrievedValue,
        keys: listResult.keys.map(k => k.name)
      },
      timestamp: new Date().toISOString()
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    return new Response(JSON.stringify({ 
      error: 'KV operation failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      availableBindings: Object.keys(platform?.env || {})
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const POST: APIRoute = async ({ request, platform }) => {
  try {
    const kv = platform?.env?.KV;
    
    if (!kv) {
      return new Response(JSON.stringify({ 
        error: 'KV namespace not available' 
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const body = await request.json();
    const { key, value } = body;
    
    if (!key || !value) {
      return new Response(JSON.stringify({ 
        error: 'Key and value are required' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Store the value
    await kv.put(key, value);
    
    return new Response(JSON.stringify({
      success: true,
      message: `Stored key: ${key}`,
      timestamp: new Date().toISOString()
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    return new Response(JSON.stringify({ 
      error: 'KV operation failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
