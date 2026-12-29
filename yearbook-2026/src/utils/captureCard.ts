/*
 * Copyright (c) Huawei Technologies Co., Ltd. 2026-2026. All Rights Reserved.
 * MindIE-SD is licensed under Mulan PSL v2.
 * You can use this software according to the terms and conditions of the Mulan PSL v2.
 * You may obtain a copy of Mulan PSL v2 at:
 *          http://license.coscl.org.cn/MulanPSL2
 * THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND,
 * EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
 * MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
 * See the Mulan PSL v2 for more details.
 */

import { toBlob, toPng } from 'html-to-image';

async function waitForImages(root: HTMLElement): Promise<void> {
  const imgs = Array.from(root.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const done = () => resolve();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
        window.setTimeout(done, 1500);
      });
    })
  );
}

const BASE_CAPTURE_OPTIONS = {
  pixelRatio: 2.2,
  cacheBust: false,
  skipFonts: true,
  fontEmbedCSS: '',
  backgroundColor: '#FAF7F2',
  filter: (node: HTMLElement) => !(node instanceof HTMLElement && node.dataset?.exportHide === 'true'),
};

export async function captureElementToPngDataUrl(
  el: HTMLElement,
  bgColor = '#F4F0EA'
): Promise<string> {
  el.setAttribute('data-exporting', 'true');
  try {
    await waitForImages(el);
    return await toPng(el, { ...BASE_CAPTURE_OPTIONS, backgroundColor: bgColor });
  } finally {
    el.removeAttribute('data-exporting');
  }
}

export async function captureElementToBlob(
  el: HTMLElement,
  bgColor = '#F4F0EA'
): Promise<Blob | null> {
  el.setAttribute('data-exporting', 'true');
  try {
    await waitForImages(el);
    return await toBlob(el, { ...BASE_CAPTURE_OPTIONS, backgroundColor: bgColor });
  } finally {
    el.removeAttribute('data-exporting');
  }
}

export function triggerDataUrlDownload(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadElementPng(
  el: HTMLElement,
  filename: string,
  bgColor = '#F4F0EA'
): Promise<string> {
  const dataUrl = await captureElementToPngDataUrl(el, bgColor);
  triggerDataUrlDownload(dataUrl, filename);
  return dataUrl;
}
