import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import ImagePicker from '../../src/shared/components/ImagePicker';

// --- Mock browser-image-compression ---
vi.mock('browser-image-compression', () => ({
  default: vi.fn(async (file) => {
    // Simulate compression by returning a smaller file
    return new File([file], file.name, { type: 'image/jpeg' });
  }),
}));

// --- Mock fetch ---
global.fetch = vi.fn();

describe('ImagePicker - Compression', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch.mockReset();
  });

  it('compresses image before upload', async () => {
    const imageCompression = (await import('browser-image-compression')).default;
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ fileId: 'img-1', imageUrl: 'https://example.com/img.jpg' }),
    });

    render(<ImagePicker propertyId="prop-1" onImagesChange={vi.fn()} />);

    const fileInput = document.getElementById('image-upload');
    const file = new File(['test-image-content'], 'test.png', { type: 'image/png' });
    Object.defineProperty(file, 'size', { value: 5 * 1024 * 1024 }); // 5MB

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(imageCompression).toHaveBeenCalled();
    });
  });

  it('falls back to original file if compression fails', async () => {
    const imageCompression = (await import('browser-image-compression')).default;
    imageCompression.mockRejectedValueOnce(new Error('Compression failed'));

    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ fileId: 'img-2', imageUrl: 'https://example.com/img2.jpg' }),
    });

    render(<ImagePicker propertyId="prop-1" onImagesChange={vi.fn()} />);

    const fileInput = document.getElementById('image-upload');
    const file = new File(['test-image-content'], 'test.png', { type: 'image/png' });

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalled();
    });
  });

  it('shows compressing status during upload', async () => {
    const imageCompression = (await import('browser-image-compression')).default;
    imageCompression.mockImplementation(async (file) => {
      await new Promise(resolve => setTimeout(resolve, 100));
      return file;
    });

    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ fileId: 'img-3', imageUrl: 'https://example.com/img3.jpg' }),
    });

    render(<ImagePicker propertyId="prop-1" onImagesChange={vi.fn()} />);

    const fileInput = document.getElementById('image-upload');
    const file = new File(['test'], 'test.png', { type: 'image/png' });

    fireEvent.change(fileInput, { target: { files: [file] } });

    expect(screen.getByText(/Compressing & Uploading/)).toBeInTheDocument();
  });

  it('rejects non-image files', () => {
    render(<ImagePicker propertyId="prop-1" onImagesChange={vi.fn()} />);

    const fileInput = document.getElementById('image-upload');
    const file = new File(['test'], 'test.txt', { type: 'text/plain' });

    fireEvent.change(fileInput, { target: { files: [file] } });

    expect(screen.getByText('Please select an image file')).toBeInTheDocument();
  });

  it('rejects files larger than 10MB', () => {
    render(<ImagePicker propertyId="prop-1" onImagesChange={vi.fn()} />);

    const fileInput = document.getElementById('image-upload');
    const file = new File(['test'], 'large.png', { type: 'image/png' });
    Object.defineProperty(file, 'size', { value: 11 * 1024 * 1024 }); // 11MB

    fireEvent.change(fileInput, { target: { files: [file] } });

    expect(screen.getByText('File size must be less than 10MB')).toBeInTheDocument();
  });
});