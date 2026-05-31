"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [ideas, setIdeas] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);

  const [newIdea, setNewIdea] = useState("");

  const [saving, setSaving] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<any>(null);

  useEffect(() => {
    checkAuth();

    fetchIdeas();

    const interval =
      setInterval(
        fetchIdeas,
        5000,
      );

    return () =>
      clearInterval(interval);

  }, []);

  async function checkAuth() {
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      window.location.href = "/login";
    }
  }

  async function fetchIdeas() {
    const { data } = await supabase

      .from("ideas")

      .select("*")

      .order(
        "pinned",

        {
          ascending: false,
        },
      )

      .order(
        "created_at",

        {
          ascending: false,
        },
      );

    setIdeas(data || []);
  }

  async function saveTypedIdea() {
    if (saving || !newIdea.trim()) {
      return;
    }

    setSaving(true);

    const ideaText = newIdea;

    setShowModal(false);

    setNewIdea("");

    try {
      const { data, error } = await supabase

        .from("ideas")

        .insert({
          transcript: ideaText,

          status: "processing",
        })

        .select()

        .single();

      if (error) {
        throw error;
      }

      setShowModal(false);

      fetchIdeas();

      await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/process-text`,

        {
          method: "POST",

          headers: {
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
              }`,

            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            idea_id: data.id,

            transcript: ideaText,
          }),
        },
      );

      fetchIdeas();
    } catch (err) {
      console.error(err);
    }

    setSaving(false);
  }

  async function startRecording(){

  const stream =
    await navigator.mediaDevices.getUserMedia({
      audio:true
    });

  const recorder =
    new MediaRecorder(stream);

  const chunks:Blob[] = [];

  recorder.ondataavailable = e => {
    chunks.push(e.data);
  };

  recorder.onstop = async () => {

    const audioBlob =
      new Blob(
        chunks,
        {
          type:"audio/webm"
        }
      );

    await uploadRecording(audioBlob);

    stream.getTracks().forEach(
      track => track.stop()
    );

  };

  recorder.start();

  setMediaRecorder(recorder);

  setIsRecording(true);

}



function stopRecording(){

  mediaRecorder?.stop();

  setIsRecording(false);

}



async function uploadRecording(
  audioBlob:Blob
){

  try{

    setUploadingAudio(true);

    const filename =
      `${crypto.randomUUID()}.webm`;

    const { error: uploadError } =
      await supabase.storage

        .from("audio_files")

        .upload(
          filename,
          audioBlob,
          {
            contentType:"audio/webm"
          }
        );

    if(uploadError){

      throw uploadError;

    }



    const {data,error} =
      await supabase

        .from("ideas")

        .insert({

          audio_url:filename,

          status:"pending"

        })

        .select()

        .single();



    if(error){

      throw error;

    }

    setShowModal(false);

    fetchIdeas();


    await fetch(

`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/transcribe`,

      {

        method:"POST",

        headers:{

          Authorization:
            `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,

          "Content-Type":
            "application/json"

        },

        body:JSON.stringify({

          idea_id:data.id,

          audio_path:filename

        })

      }

    );

    setUploadingAudio(false);

    fetchIdeas();



  }catch(err){

    console.error(err);

    alert("Upload failed");

    setUploadingAudio(false);

  }

}

  async function togglePin(
    id: number,

    current: boolean,
  ) {
    await supabase

      .from("ideas")

      .update({
        pinned: !current,
      })

      .eq(
        "id",

        id,
      );

    setIdeas(
      ideas.map((idea) =>
        idea.id === id
          ? {
            ...idea,

            pinned: !current,
          }
          : idea,
      ),
    );
  }

  const filtered = ideas.filter(
    (idea) =>
      idea.title?.toLowerCase().includes(search.toLowerCase()) ||
      idea.summary?.toLowerCase().includes(search.toLowerCase()) ||
      idea.transcript?.toLowerCase().includes(search.toLowerCase()),
  );

  const pinned = filtered.filter((i) => i.pinned);

  const recent = filtered.filter((i) => !i.pinned);

  function IdeaRow({ idea }: { idea: any }) {
    return (
      <div
        className="

bg-[#1a1d29]/70

rounded-3xl

border

border-[#2b3145]

hover:border-violet-500

transition

p-5

flex

justify-between

gap-4

"
      >
        <Link href={`/idea/${idea.id}`} className="flex-1">
          <div className="font-medium text-lg">{idea.title || "Untitled"}</div>

          {
            idea.status === "pending" &&

            <p className="text-xs text-amber-400 mt-1">
              Processing...
            </p>
          }

          <div className="text-sm text-gray-400 mt-2">
            {idea.summary || idea.transcript || "No summary"}
          </div>

          {
            idea.status === "complete" &&
            idea.tags?.length > 0 && (

              <div className="flex gap-2 mt-3">

                {idea.tags.map((tag: string) => (

                  <span
                    key={tag}
                    className="
                      text-xs
                      px-2
                      py-1
                      rounded-full
                      bg-zinc-800
                      text-zinc-300
                    "
                  >
                    #{tag}
                  </span>

                ))}

              </div>

            )
          }

          <div className="text-xs text-gray-500 mt-3">
            {new Date(idea.created_at).toLocaleDateString()}
          </div>
        </Link>

        <button
          onClick={() =>
            togglePin(
              idea.id,

              idea.pinned,
            )
          }
          className="text-xl hover:scale-125"
        >
          {idea.pinned ? "📌" : "📍"}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#171923] to-[#0f1117] text-white">
      <div className="max-w-3xl mx-auto px-5 py-10">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1
              className="

text-3xl

md:text-5xl

font-serif

italic

font-semibold

"
            >
              Idea Listener
            </h1>

            <div className="text-gray-400 mt-2">{ideas.length} ideas</div>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="

bg-violet-600

px-4

py-2

rounded-2xl

"
          >
            + New Idea
          </button>
        </div>

        <input
          placeholder="Search ideas..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="

w-full

bg-[#1b1e28]

border

border-[#2b3145]

rounded-2xl

p-4

mb-10

"
        />

        {pinned.length > 0 && (
          <>
            <div className="uppercase text-xs tracking-widest text-violet-400 mb-4">
              Pinned
            </div>

            <div className="space-y-4 mb-10">
              {pinned.map((idea) => (
                <IdeaRow key={idea.id} idea={idea} />
              ))}
            </div>
          </>
        )}

        <div className="uppercase text-xs tracking-widest text-gray-500 mb-4">
          Recent
        </div>

        <div className="space-y-4">
          {recent.map((idea) => (
            <IdeaRow key={idea.id} idea={idea} />
          ))}
        </div>

        {showModal && (
          <div
            className="

fixed

inset-0

bg-black/60

flex

justify-center

items-center

px-4

"
          >
            <div
              className="

bg-[#1b1e28]

rounded-3xl

p-6

w-full

max-w-xl

"
            >
              <h2
                className="

text-2xl

font-serif

mb-6

"
              >
                New Idea
              </h2>

              {
  !isRecording ?

  <button
    onClick={startRecording}
    className="
      w-full
      mb-4
      bg-violet-600
      hover:bg-violet-500
      rounded-xl
      p-3
    "
  >
    {
      uploadingAudio
        ? "Uploading..."
        : "🎤 Start Recording"
    }
  </button>

  :

  <button
    onClick={stopRecording}
    className="
      w-full
      mb-4
      bg-red-600
      hover:bg-red-500
      rounded-xl
      p-3
    "
  >
    ⏹ Stop Recording
  </button>
}

              <textarea
                value={newIdea}
                onChange={(e) => setNewIdea(e.target.value)}
                rows={8}
                placeholder="Type your idea..."
                className="

w-full

bg-[#111]

rounded-2xl

p-4

mb-6

"
              />

              <div className="flex justify-end gap-4">
                <button onClick={() => setShowModal(false)}>Cancel</button>

                <button
                  disabled={saving}
                  onClick={saveTypedIdea}
                  className="

bg-violet-600

px-4

py-2

rounded-xl

disabled:opacity-50

"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
