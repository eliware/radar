async function withScreenshotPageLifecycle(page, operation) {
  try {
    return await operation();
  } finally {
    await page.close();
  }
}
export default withScreenshotPageLifecycle;
