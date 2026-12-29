/**
 * Cloudinary Upload Module - Prabhat Maharjan Studio
 * Handles unsigned direct browser uploads for Audio (MP3/WAV/OGG) and Images (Covers/Gallery).
 */

window.CLOUDINARY_CONFIG = {
  cloudName: 'ksg8lk4z',
  uploadPreset: 'prabhat_studio'
};

window.CLOUDINARY_READY = Boolean(
  window.CLOUDINARY_CONFIG.cloudName && window.CLOUDINARY_CONFIG.uploadPreset
);

/**
 * Upload a file directly to Cloudinary using unsigned preset with progress tracking
 * @param {File} file
 * @param {'image'|'video'|'auto'} resourceType - Use 'video' or 'auto' for audio files (MP3/WAV)
 * @param {string} folder
 * @param {function} onProgress
 * @returns {Promise<string>} - Secure HTTPS URL
 */
window.uploadToCloudinary = function(file, resourceType = 'auto', folder = 'prabhat_studio', onProgress = () => {}) {
  const { cloudName, uploadPreset } = window.CLOUDINARY_CONFIG;
  if (!cloudName || !uploadPreset) {
    return Promise.reject(new Error('Cloudinary is not configured.'));
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;

  // Immediately reject > 100 MB so admin.js routes straight to Firebase Storage without wasting bandwidth
  if (file.size > 100 * 1024 * 1024) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return Promise.reject(new Error(`File is ${sizeMb} MB (exceeds Cloudinary 100 MB free limit).`));
  }

  // Use 10 MB chunked upload for large WAV/audio files (> 20 MB) to prevent 99% network timeouts
  const CHUNK_SIZE = 10 * 1024 * 1024;
  if (file.size > 20 * 1024 * 1024 && file.size <= 100 * 1024 * 1024) {
    return (async () => {
      const uniqueUploadId = 'uq_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
      const totalBytes = file.size;
      let start = 0;

      while (start < totalBytes) {
        const end = Math.min(start + CHUNK_SIZE, totalBytes);
        const chunk = file.slice(start, end);
        const formData = new FormData();
        formData.append('file', chunk);
        formData.append('upload_preset', uploadPreset);
        if (folder) formData.append('folder', folder);

        const res = await new Promise((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open('POST', endpoint, true);
          xhr.setRequestHeader('X-Unique-Upload-Id', uniqueUploadId);
          xhr.setRequestHeader('Content-Range', `bytes ${start}-${end - 1}/${totalBytes}`);

          xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
              const overallPct = Math.round(((start + e.loaded) / totalBytes) * 100);
              onProgress(Math.min(overallPct, 99));
            }
          });

          xhr.addEventListener('load', () => {
            try {
              const parsed = JSON.parse(xhr.responseText);
              if (xhr.status >= 200 && xhr.status < 300) {
                resolve(parsed);
              } else {
                const msg = (parsed.error && parsed.error.message) ? parsed.error.message : `Chunk failed (HTTP ${xhr.status})`;
                reject(new Error(msg));
              }
            } catch (err) {
              reject(new Error(`Invalid chunk response (HTTP ${xhr.status})`));
            }
          });

          xhr.addEventListener('error', () => {
            reject(new Error('Network error during chunked upload to Cloudinary.'));
          });

          xhr.send(formData);
        });

        if (end >= totalBytes && res && res.secure_url) {
          onProgress(100);
          return res.secure_url;
        }
        start = end;
      }
      throw new Error('Chunked upload completed without URL.');
    })();
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);
  if (folder) {
    formData.append('folder', folder);
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        const pct = Math.round((e.loaded / e.total) * 100);
        onProgress(pct);
      }
    });

    xhr.addEventListener('load', () => {
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && res.secure_url) {
          resolve(res.secure_url);
        } else {
          const msg = (res.error && res.error.message) ? res.error.message : `Upload failed (HTTP ${xhr.status})`;
          reject(new Error(msg));
        }
      } catch (err) {
        reject(new Error(`Invalid response from Cloudinary (HTTP ${xhr.status})`));
      }
    });

    xhr.addEventListener('error', () => {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      if (file.size > 100 * 1024 * 1024) {
        reject(new Error(`File is ${sizeMb} MB, which exceeds Cloudinary's 100 MB free limit. Please convert WAV to MP3 (320kbps).`));
      } else {
        reject(new Error(`Network error while uploading (${sizeMb} MB) to Cloudinary.`));
      }
    });

    xhr.send(formData);
  });
};

/**
 * Upload audio file (MP3, WAV, OGG) to Cloudinary
 */
window.uploadAudioToCloud = function(file, trackId, onProgress = () => {}) {
  return window.uploadToCloudinary(file, 'auto', 'prabhat_studio/tracks', onProgress);
};

/**
 * Upload image file (Cover Art / Gallery Photo) to Cloudinary
 */
window.uploadImageToCloud = function(file, folder = 'prabhat_studio/images', onProgress = () => {}) {
  return window.uploadToCloudinary(file, 'image', folder, onProgress);
};
