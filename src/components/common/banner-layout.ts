export function homeBannerFrame(viewportWidth: number) {
  const width = Math.min(viewportWidth, 1180);
  return { width, height: width / (viewportWidth >= 768 ? 3 : 1.76) };
}
