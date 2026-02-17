/**
 * Applies a text watermark to an image URL (Base64 or Blob URL) and returns a new Base64 Data URL.
 */
export const applyWatermarkToImage = async (imageUrl: string, text: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Enable cross-origin for blob/data URLs if needed, though mostly handled by creating the blob locally
    img.crossOrigin = "anonymous"; 
    img.src = imageUrl;

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
         reject(new Error("Could not get canvas context"));
         return;
      }

      // 1. Draw Original Image
      ctx.drawImage(img, 0, 0);

      // 2. Configure Watermark Text
      // Dynamic font size based on image width (approx 4%)
      const fontSize = Math.floor(img.width * 0.04); 
      ctx.font = `bold ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      
      const padding = Math.floor(img.width * 0.03);
      const x = canvas.width - padding;
      const y = canvas.height - padding;

      // 3. Draw Text Shadow/Stroke (for visibility on any background)
      ctx.shadowColor = "rgba(0,0,0,0.8)";
      ctx.shadowBlur = 4;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.strokeText(text, x, y);

      // 4. Draw Main Text
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillText(text, x, y);

      // 5. Export
      resolve(canvas.toDataURL('image/png'));
    };

    img.onerror = (err) => {
      console.error("Error loading image for watermark", err);
      reject(err);
    };
  });
};
