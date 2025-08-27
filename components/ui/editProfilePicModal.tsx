"use client";

import React, { useState, FormEvent, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { ImCamera } from "react-icons/im";
import { useLanguage } from '@/context/languageContext';
import { translations } from '@/lib/translations';

export default function EditarFotoModal({ profile }: { profile: any }) {
    const [open, setOpen] = useState(false);

    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [signedUrl, setSignedUrl] = useState<string | null>(null);
    const [userId, setUserId] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const { language } = useLanguage();
    const t = translations[language];


    useEffect(() => {
        const getUser = async () => {
            const { data } = await createClient().auth.getUser();
            setUserId(data.user?.id || null);
        };
        getUser();
    }, []);

    const handleUpload = async (e: FormEvent): Promise<boolean> => {
        e.preventDefault();
        if (!file || !userId) return false;

        setUploading(true);
        setErrorMsg(null);

        const supabase = createClient();
        const extension = file.name.split('.').pop();
        const filePath = `${userId}/avatar.${extension}`;

        console.log('filePath: ' + filePath);
        //console.log('file: ' + file.name);
        //console.log('userId: ' + userId);
        const { error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(filePath, file, { upsert: true });

        if (uploadError) {
            setErrorMsg('Error al subir archivo');
            console.error(uploadError);
            setUploading(false);
            return false;
        }

        const { error: updateError } = await supabase
            .from('usuarios')
            .update({ avatar_url: filePath })
            .eq('id', userId);

        if (updateError) {
            console.error('Error al guardar la ruta en usuarios:', updateError);
            setUploading(false);
            return false;
        } else {
            console.log('Ruta guardada correctamente en ' + filePath);
        }

        setUploading(false);
        return true;
    };

    return (
        <>
            <Button
                size="sm"
                className="absolute bottom-2 right-2 rounded-full bg-[#E84E8A] hover:bg-[#D43D79]"
                onClick={() => setOpen(true)}
            >
                <ImCamera className="text-white size-4" />
            </Button>

            {open && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-scroll">
                    <div className="container bg-slate-100 p-6 rounded shadow-lg w-3/4 md:w-1/2">
                        <h2 className="text-lg font-semibold mb-2">{t.editProfilePic}</h2>
                        <form onSubmit={async (e) => {
                            const result = await handleUpload(e);
                            if (result === true) {
                                setOpen(false);
                            }
                        }}>

                            <div className="p-4 border rounded max-w-md">

                                <label className="mb-2 flex flex-col items-center cursor-pointer">
                                    <span className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 text-sm">
                                        {language === 'es' ? 'Seleccionar archivo' : 'Select file'}
                                    </span>
                                    <input
                                        type="file"
                                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                                        className="hidden"
                                    />
                                    <span className="text-xs mt-1 text-gray-500 text-center">
                                        {file?.name || (language === 'es' ? 'Ningún archivo seleccionado' : 'No file selected')}
                                    </span>
                                </label>

                                {signedUrl && (
                                    <div className="mt-4">
                                        <p className="text-green-600">Archivo registrado correctamente:</p>
                                        <a href={signedUrl} target="_blank" className="text-blue-600 underline">
                                            Ver archivo (válido por 1 hora)
                                        </a>
                                    </div>
                                )}

                                {errorMsg && <p className="text-red-600 mt-2">{errorMsg}</p>}
                            </div>
                            <div className="flex md:flex-row flex-col gap-4 justify-end">
                                <Button type="button" onClick={() => setOpen(false)}>
                                    {t.cancel}
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={!file || uploading || !userId}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50"
                                >
                                    {uploading ? t.uploading : t.uploadPicture}
                                </Button>

                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}