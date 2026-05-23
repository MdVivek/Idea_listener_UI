"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function Home() {

  const [ideas, setIdeas] = useState<any[]>([]);
  const [search, setSearch] = useState("");


  useEffect(() => {

    fetchIdeas();

  }, []);



  async function fetchIdeas() {

    const { data } = await supabase

      .from("ideas")

      .select("*")

      .order(

        "pinned",

        {

          ascending: false

        }

      )

      .order(

        "created_at",

        {

          ascending: false

        }

      );


    setIdeas(

      data || []

    );

  }


  async function togglePin(

    id: number,

    current: boolean

  ) {

    await supabase

      .from("ideas")

      .update({

        pinned:

          !current

      })

      .eq(

        "id",

        id

      );



    setIdeas(

      ideas.map(

        idea =>

          idea.id === id

            ?

            {

              ...idea,

              pinned:

                !current

            }

            :

            idea

      )

    );

  }


  const filtered =

    ideas.filter(

      idea =>

        idea.title
          ?.toLowerCase()
          .includes(

            search.toLowerCase()

          )

        ||

        idea.summary
          ?.toLowerCase()
          .includes(

            search.toLowerCase()

          )

        ||

        idea.transcript
          ?.toLowerCase()
          .includes(

            search.toLowerCase()

          )

    );



  const pinned =

    filtered.filter(

      i => i.pinned

    );

  const recent =

    filtered.filter(

      i => !i.pinned

    );



  function IdeaRow({

    idea

  }: {

    idea: any

  }) {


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


        <Link

          href={`/idea/${idea.id}`}

          className="flex-1"

        >


          <div className="font-medium text-lg">

            {

              idea.title

              ||

              "Untitled"

            }

          </div>



          <div className="text-sm text-gray-400 mt-2 line-clamp-2">

            {

              idea.summary

              ||

              "No summary"

            }

          </div>



          <div className="text-xs text-gray-500 mt-3">

            {

              new Date(

                idea.created_at

              )

                .toLocaleDateString()

            }

          </div>



        </Link>

        <button

          onClick={

            () =>

              togglePin(

                idea.id,

                idea.pinned

              )

          }


          className="text-xl hover:scale-125 transition"

        >

          {

            idea.pinned

              ?

              "📌"

              :

              "📍"

          }

        </button>



      </div>

    )

  }

  return (

    <div className="min-h-screen bg-gradient-to-b from-[#171923] to-[#0f1117] text-white">


      <div className="max-w-3xl mx-auto px-5 py-10">


        <div className="flex justify-between items-center mb-10">


          <h1

            className="

text-3xl

md:text-5xl

font-serif

italic

font-semibold

tracking-tight

"

          >

            Idea Listener

          </h1>


          <div className="text-gray-400">

            {

              ideas.length

            }

            {" "}Ideas

          </div>


        </div>


        <input

          placeholder="Search ideas..."

          value={search}

          onChange={

            e =>

              setSearch(

                e.target.value

              )

          }

          className="

w-full

bg-[#1b1e28]

border

border-[#2b3145]

rounded-2xl

p-4

mb-10

focus:border-violet-500

outline-none

"

        />


        {

          pinned.length > 0 && (

            <>

              <div className="uppercase text-xs tracking-widest text-violet-400 mb-4">

                Pinned

              </div>


              <div className="space-y-4 mb-10">

                {

                  pinned.map(

                    idea =>

                      <IdeaRow

                        key={idea.id}

                        idea={idea}

                      />

                  )

                }

              </div>

            </>

          )

        }

        <div className="uppercase text-xs tracking-widest text-gray-500 mb-4">

          Recent

        </div>


        <div className="space-y-4">

          {

            recent.map(

              idea =>

                <IdeaRow

                  key={idea.id}

                  idea={idea}

                />

            )

          }

        </div>

      </div>

    </div>

  )

}