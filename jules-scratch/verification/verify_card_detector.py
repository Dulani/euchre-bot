import asyncio
from playwright.async_api import async_playwright, expect

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(permissions=['camera'])
        page = await context.new_page()

        # Listen for console events and print them
        page.on("console", lambda msg: print(f"Browser Console: {msg.text}"))

        await page.goto("file:///app/index.html")

        results_locator = page.locator("#results")

        try:
            await expect(results_locator).to_have_text("Empty | Empty | Empty | Empty | Empty", timeout=10000)
            print("Verification successful!")
        except Exception as e:
            print(f"Verification failed: {e}")

        await page.screenshot(path="jules-scratch/verification/verification.png")
        print("Screenshot taken as jules-scratch/verification/verification.png")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(main())
