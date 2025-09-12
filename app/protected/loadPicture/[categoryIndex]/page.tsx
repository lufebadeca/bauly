"use client";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import DynamicForm from "@/components/dynamicForm";
import Link from "next/link";
import { useLanguage } from "@/context/languageContext";
import { translations } from "@/lib/translations";
import { createClient } from "@/utils/supabase/client";
import { toast } from "sonner";
import { useParams } from "next/navigation";

import {
  GoogleGenAI,
  createUserContent,
  createPartFromUri,
} from "@google/genai";
import { ImageUploader } from "@/components/ui/imageUploader";
import { useAuthUser } from "@/hooks/useAuthUser";
import { categories } from "@/utils/categories/categories";
import { Category } from "@/types/types";

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

const ai = new GoogleGenAI({ apiKey });

export default function ElementoPage() {
  const params = useParams();
  const categoryIndex = Number(params.categoryIndex);
  const [selectedOptionIndex, setSelectedOptionIndex] =
    useState<number>(categoryIndex);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [forms, setForms] = useState<any[]>([]);
  const [geminiModel, setGeminiModel] = useState<string>("gemini-2.0-flash");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [previews, setPreviews] = useState<string[]>([]);

  const { language } = useLanguage();
  const t = translations[language];

  const { authUser, loading: loadingAuthUser } = useAuthUser();

  /*const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(files);

    const previewsArray = files.map((file) => URL.createObjectURL(file));
    setPreviews(previewsArray);
  };

  useEffect(() => {
    console.log("🆕 Forms actualizados:", forms);
  }, [forms]);*/

  // Cleanup previews
  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  function handleDeleteForm(id: string) {
    const formToDelete = forms.find((form) => form.__id === id);
    if (formToDelete && typeof formToDelete.__fileIndex === "number") {
      // Remove the file and its preview
      setSelectedFiles((prev) =>
        prev.filter((_, index) => index !== formToDelete.__fileIndex)
      );
      setPreviews((prev) =>
        prev.filter((_, index) => index !== formToDelete.__fileIndex)
      );
    }
    //toast.success(t.itemDeleted);
    setForms((prev) => prev.filter((form) => form.__id !== id));
    if (forms.length === 0) {
      setSelectedFiles([]);
      setPreviews([]);
    }
  }

  async function scanUpload(files: File[], opcion: Category) {
    setIsLoading(true);

    const uploadedImages = await Promise.all(
      files.map((file) => ai.files.upload({ file }))
    );

    const contents = uploadedImages.map((image) =>
      createPartFromUri(image.uri ?? "", image.mimeType ?? "")
    );

    let geminiPropmt;

    console.log("opcion denro de main es", opcion);

    const geminiPrompt = language === "en"
      ? `Analyze this ${opcion.clase.en} and return a JSON taking into account the following elements: ${opcion.campos.en.join(", ")}. If you don't find any field, return it as null, except for the price, which should be a number in COP.`
      : `Analiza este ${opcion.clase.es} y devuelve un JSON teniendo en cuenta los siguientes elementos: ${opcion.campos.es.join(", ")}. Si no encuentras algún campo, devuélvelo como null, excepto el precio, que debe ser un numero en COP.`;
    console.log(geminiPrompt);

    const response = await ai.models.generateContent({
      // model: "gemini-2.5-pro-exp-03-25" pago
      // "gemini-2.0-flash" gratis
      model: geminiModel,
      contents: [
        createUserContent([
          geminiPrompt,
          ...contents
        ])
      ],
    });

    console.log(response.text);
    const cleanedText = response.text?.replace(/^```json\s*|\s*```$/g, "");
    // const cleanedText = response.text?.replace(/^json\s*|\s*$/g, '');
    // const cleanedText2 = cleanedText?.replace('```', '');
    const jsonResp = JSON.parse(cleanedText ?? "");
    console.log(jsonResp, "!!!");

    const supabase = createClient();
    const extension = files[0].name.split(".").pop();
    const filePath = `${opcion.clase.en}/${Date.now()}_${Math.random().toString(36).substring(2, 8)}_${opcion.clase.en}.${extension}`;
    console.log("filePath: " + filePath);

    const { error: uploadError } = await supabase.storage
      .from("collection-pics")
      .upload(filePath, files[0], { upsert: true });

    if (uploadError) {
      console.error(uploadError);
      setIsLoading(false);
      return false;
    }
    console.log("File uploaded successfully");

    setForms((prevForms) => [
      ...prevForms,
      ...(Array.isArray(jsonResp) ? jsonResp : [jsonResp]).map(
        (form, index) => ({
          //pasa uno o lista jsonResp
          ...form,
          imagen_url: filePath,
          __id: crypto.randomUUID(),
          __fileIndex: selectedFiles.length - files.length + index,
          // Store the index of the file that generated this form
        })
      ),
    ]);
    console.log(forms);
    setIsLoading(false);
    toast.success(t.itemProcessed);
  }

  // const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   if (event.target.files && event.target.files.length > 0) {
  //     setSelectedFiles(Array.from(event.target.files));
  //   }
  // };

  const handleOptionChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedOptionIndex(Number(event.target.value));
  };

  const handleScanUpload = () => {
    if (selectedFiles.length === 0) {
      console.log("No files selected");
      toast.error(t.noFileSelected);
      return;
    }
    toast.info(t.processingWithAI);
    scanUpload(selectedFiles, categories[selectedOptionIndex]).catch(
      (error) => {
        console.error("Error executing main function:", error);
      }
    );
  };

  return (
    <div className="flex-1 w-full flex flex-col gap-12 items-center">
      <h1 className="text-3xl font-bold mt-3 text-center">{t.uploadPicture}</h1>

      <div className="flex-1 w-full flex flex-col gap-4 items-center">
        <div className="space-y-4 w-full md:w-max flex flex-col justify-center items-center">
          {/* select category and gemini model */}
          <div className="flex flex-col md:flex-row gap-2 w-full md:w-max justify-center items-center">
            {/* Select input */}
            <div className="flex flex-col gap-1 w-full md:w-[250px]">
              <label className="block text-sm font-medium text-muted-foreground mb-1">
                {t.category}
              </label>
              <select
                value={selectedOptionIndex}
                onChange={(e) => setSelectedOptionIndex(Number(e.target.value))}
                className="w-full md:w-full rounded-md border border-input bg-card/40 px-3 py-2 text-sm shadow-sm focus:border-[#E84E8A] focus:ring-1 focus:ring-[#E84E8A] transition"
              >
                {categories.map((opcion, index) => (
                  <option key={index} value={index}>
                    {language === "en" ? opcion.clase.en : opcion.clase.es}
                  </option>
                ))}
              </select>

              {/* Botón para ir a la colección */}
              <Link
                href={`/collection/${authUser?.id}/${categories[selectedOptionIndex]?.clase.es}`}
                className="mt-2 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#E84E8A] hover:bg-[#d4427a] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#E84E8A] transition"
              >
                {language === "en" ? "Go to Collection" : "Ir a la Colección"}
              </Link>
            </div>
          </div>

          <ImageUploader
            onImageSelected={(file: File) => {
              setSelectedFiles((prev) => [...prev, file]);
              const previewUrl = URL.createObjectURL(file);
              setPreviews((prev) => [...prev, previewUrl]);
            }}
            isProcessing={isLoading}
            category={categories[selectedOptionIndex]?.clase?.es}
            clearSelectedFiles={() => setSelectedFiles([])}
          />

          {/* Run button */}
          <button
            onClick={handleScanUpload}
            disabled={isLoading || selectedFiles.length === 0}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 w-full md:w-max disabled:bg-gray-400"
          >
            {t.scan}
          </button>
        </div>

        {Array.isArray(forms) &&
          forms.length > 0 &&
          typeof forms[0] === "object" &&
          forms.map((item: any, index: number) => (
            <div key={item.__id} className="mb-8 border-b pb-4">
              <DynamicForm
                data={item}
                type={
                  language === "en"
                    ? categories[selectedOptionIndex]?.clase?.en
                    : categories[selectedOptionIndex]?.clase?.es
                }
                onDelete={() => handleDeleteForm(item.__id)}
                formIndex={index}
              />
            </div>
          ))}
        {/* {forms && <DynamicForm data={forms}/>} */}
      </div>
    </div>
  );
}
