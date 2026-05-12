const config = require('../support/config');

class BasePage {
  constructor(page) {
    this.page = page;
    this.baseUrl = config.frontendUrl;
  }

  async goto(path = '', { retries = 3, timeout = 60000 } = {}) {
    const url = `${this.baseUrl}${path}`;
    let lastErr;
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        await this.page.goto(url, { waitUntil: 'networkidle', timeout });
        return;
      } catch (err) {
        lastErr = err;
        if (attempt < retries) await this.page.waitForTimeout(2000);
      }
    }
    throw new Error(`Failed to navigate to ${url} after ${retries} attempts: ${lastErr?.message}`);
  }

  /**
   * Polls a synchronous evaluator until it returns a truthy value or the timeout elapses.
   * Returns the resolved value, or null on timeout.
   */
  async pollUntil(evaluator, { timeout = 30000, interval = 1000, onTick } = {}) {
    const start = Date.now();
    let last = null;
    while (Date.now() - start < timeout) {
      last = await evaluator();
      if (onTick) await onTick(last);
      if (last) return last;
      await this.page.waitForTimeout(interval);
    }
    return last;
  }
}

module.exports = { BasePage };
