const { run } = require('./deepseek.test');

(async () => {
  try {
    const result = await run();
    console.log('✅ DeepSeek integration tests passed');
    process.exit(0);
  } catch (err) {
    console.error('❌ Tests failed:', err && err.message ? err.message : err);
    process.exit(1);
  }
})();