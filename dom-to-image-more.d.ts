declare module 'dom-to-image-more' {
  interface DomToImage {
    toPng(node: HTMLElement): Promise<string>;
    toJpeg(node: HTMLElement, options?: { quality: number }): Promise<string>;
    toSvg(node: HTMLElement): Promise<string>;
    toBlob(node: HTMLElement): Promise<Blob>;
  }

  const domtoimage: DomToImage;
  export default domtoimage;
}