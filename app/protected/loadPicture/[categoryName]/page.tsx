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
import { generatePrompt, buildResponseSchema } from "@/utils/prompt-generator";

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

const ai = new GoogleGenAI({ apiKey });

export default function ElementoPage() {
  const params = useParams();
  const categoryParam = params.categoryName as string;
  const [selectedOptionName, setSelectedOptionName] =
    useState<string>(categoryParam);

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

    console.log("opcion denro de main es", opcion);

    const geminiPrompt = generatePrompt(opcion, language);
    console.log(geminiPrompt);

    //const generatedResponseSchema = buildResponseSchema(opcion, language);
    //console.log(generatedResponseSchema);

    const response = await ai.models.generateContent({
      model: geminiModel,
      contents: [createUserContent([geminiPrompt, ...contents])],
      config: {
        systemInstruction: `
          ROL: Eres un autómata de extracción de datos para un catálogo.
          FUNCIÓN: Tu única salida debe ser un objeto JSON válido y completo.
          REGLAS ESTRICTAS:
          1. Los valores de los campos no deben superar 150 caracteres como máximo.
          2. NO generes NADA de texto, explicaciones, markdown (como \`\`\`json), o comentarios.
          3. Los valores de los campos deben ser extremadamente concisos y directos, extraídos de la imagen.
          4. NUNCA uses saltos de línea (\n) dentro de los valores string.
        `,
        temperature: 0.3,
      },
    });

    console.log(response.text);
    const cleanedText = response.text?.replace(/^```json\s*|\s*```$/g, "");
    // const cleanedText = response.text?.replace(/^json\s*|\s*$/g, '');
    // const cleanedText2 = cleanedText?.replace('```', '');
    const jsonResp = JSON.parse(cleanedText ?? "");
    console.log(jsonResp, "!!!");

    // Reorder fields to match the original category fields order
    const fieldsOrder = language === "en" ? opcion.campos.en : opcion.campos.es;
    const reorderObject = (obj: any) => {
      const ordered: Record<string, any> = {};
      // Insert known fields first, in the defined order
      fieldsOrder.forEach((f: string) => {
        ordered[f] = obj?.[f] ?? null;
      });
      // Append any extra fields returned by the model, preserving their order
      Object.keys(obj || {}).forEach((k) => {
        if (!(k in ordered)) {
          ordered[k] = obj[k];
        }
      });
      return ordered;
    };

    const orderedJsonResp = Array.isArray(jsonResp)
      ? jsonResp.map(reorderObject)
      : reorderObject(jsonResp);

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
      ...(Array.isArray(orderedJsonResp)
        ? orderedJsonResp
        : [orderedJsonResp]
      ).map((form, index) => ({
        //pasa uno o lista jsonResp
        ...form,
        imagen_url: filePath,
        __id: crypto.randomUUID(),
        __fileIndex: selectedFiles.length - files.length + index,
        // Store the index of the file that generated this form
      })),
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
    setSelectedOptionName(event.target.value);
  };

  const handleScanUpload = () => {
    if (selectedFiles.length === 0) {
      console.log("No files selected");
      toast.error(t.noFileSelected);
      return;
    }
    toast.info(t.processingWithAI);
    const category = categories.find((category)=>category.name===selectedOptionName);
    if (!category) {
      console.error("Category not found");
      toast.error("Category not found");
      return;
    }
    scanUpload(selectedFiles, category).catch(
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
                value={selectedOptionName}
                onChange={(e) => setSelectedOptionName(e.target.value)}
                className="w-full md:w-full rounded-md border border-input bg-card/40 px-3 py-2 text-sm shadow-sm focus:border-[#E84E8A] focus:ring-1 focus:ring-[#E84E8A] transition"
              >
                {categories.map((opcion, index) => (
                  <option key={index} value={opcion.name}>
                    {language === "en" ? opcion.title.en : opcion.title.es}
                  </option>
                ))}
              </select>

              {/* Botón para ir a la colección */}
              <Link
                href={`/collection/${authUser?.id}/${categories.find((category)=>category.name===selectedOptionName)?.clase.es}`}
                className="mt-2 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-card bg-primary hover:bg-primary/60 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#fcb900] transition"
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
            category={categories.find((category)=>category.name===selectedOptionName)?.clase?.es}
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
                    ? categories.find((category) => category.name === selectedOptionName)?.clase?.en || categories.find((category) => category.name === "otros")!.clase?.en
                    : categories.find((category) => category.name === selectedOptionName)?.clase?.es || categories.find((category) => category.name === "otros")!.clase?.es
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
