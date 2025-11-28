const baseURL = import.meta.env.VITE_SERVER_URL;

if (!baseURL) {
  console.error("❌ VITE_SERVER_URL is not defined!");
}

async function convertToJson(res) {
  if (res.ok) {
    return res.json();
  } else {
    throw new Error("Bad Response");
  }
}

export default class ExternalServices {
  constructor() {
    // this.category = category;
    // this.path = `../public/json/${this.category}.json`;
  }
  async getData(category = null) {  

    const response = await fetch(`${baseURL}products/search/${category}`);
    const data = await convertToJson(response);
    
    return data.Result;
  }
  async findProductById(id) {
    const response = await fetch(`${baseURL}product/${id}`);
    const data = await convertToJson(response);
    // console.log(data.Result);
    return data.Result;
  }

  async searchProducts(query) {
    const response = await fetch(`${baseURL}products/search/${query}`);
    const data = await convertToJson(response);
    return data.Result;
  }

  async checkout(order) {
    if (!baseURL) {
      throw new Error('Server base URL not configured');
    }

    const res = await fetch(`${baseURL}checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });

    // Try to parse response body even on non-OK to extract errors
    const text = await res.text();
    let parsed = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch (err) {
      // ignore parse error
    }

    if (res.ok) {
      return parsed || { ok: true };
    }

    const err = new Error(parsed?.message || `Request failed: ${res.status}`);
    err.response = parsed;
    throw err;
  }

}
