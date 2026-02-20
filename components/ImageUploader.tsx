import React, { useState, useCallback, useRef } from 'react';

interface ImageUploaderProps {
    onImageUpload: (base64: string) => void;
    title: string;
}

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });
};

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, title }) => {
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = useCallback(async (file: File) => {
        if (file && file.type.startsWith('image/')) {
            const base64 = await fileToBase64(file);
            setImagePreview(base64);
            onImageUpload(base64);
        } else {
            alert('Please upload a valid image file.');
        }
    }, [onImageUpload]);

    const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback(async (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            await handleFileUpload(e.dataTransfer.files[0]);
        }
    }, [handleFileUpload]);

    const handlePaste = useCallback(async (e: React.ClipboardEvent<HTMLDivElement>) => {
        const items = e.clipboardData.items;
        for (let i = 0; i < items.length; i++) {
            if (items[i].type.indexOf('image') !== -1) {
                const file = items[i].getAsFile();
                if (file) {
                    await handleFileUpload(file);
                }
                break;
            }
        }
    }, [handleFileUpload]);
    
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            await handleFileUpload(e.target.files[0]);
        }
    };

    const triggerFileSelect = () => fileInputRef.current?.click();

    return (
        <div className="w-full flex flex-col items-center gap-4">
            <h2 className="text-xl font-bold text-slate-700">{title}</h2>
            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onPaste={handlePaste}
                onClick={triggerFileSelect}
                className={`relative w-full aspect-square border-2 border-dashed rounded-2xl flex items-center justify-center text-center p-4 cursor-pointer transition-all duration-300 shadow-sm ${isDragging ? 'border-sky-500 bg-sky-50' : 'border-slate-300 bg-white hover:border-sky-400 hover:bg-slate-50'}`}
                tabIndex={0}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                />
                {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="max-h-full max-w-full object-contain rounded-lg shadow-sm" />
                ) : (
                    <div className="flex flex-col items-center gap-3 text-slate-400 group-hover:text-sky-500 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-14 w-14 transition-transform group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        <p className="font-medium">Drag & drop or click to browse</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImageUploader;