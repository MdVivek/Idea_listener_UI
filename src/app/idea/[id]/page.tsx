"use client";

import {

    use,
    useEffect,
    useState

}

    from "react";

import {

    supabase

}

    from "@/lib/supabase";


export default function IdeaPage({

    params

}: {

    params:

    Promise<{

        id: string

    }>

}) {


    const {

        id

    }

        =

        use(
            params
        );


    const [

        idea,
        setIdea

    ]

        =

        useState<any>(
            null
        );





    useEffect(

        () => {

            fetchIdea();

        },

        []

    );





    async function fetchIdea() {

        const {

            data

        }

            =

            await supabase

                .from(
                    "ideas"
                )

                .select("*")

                .eq(

                    "id",

                    id

                )

                .single();



        setIdea(
            data
        );

    }







    async function saveIdea() {

        await supabase

            .from("ideas")

            .update({

                title:
                    idea.title,

                summary:
                    idea.summary,

                transcript:
                    idea.transcript,

                notes:
                    idea.notes,

                edited_at:

                    new Date()

            })

            .eq(

                "id",

                id
            );


        alert(

            "Saved"

        );

    }






    async function togglePin() {

        await supabase

            .from("ideas")

            .update({

                pinned:

                    !idea.pinned

            })

            .eq(

                "id",

                id

            );


        setIdea({

            ...idea,

            pinned:

                !idea.pinned

        });


    }






    async function deleteIdea() {

        if (

            !confirm(

                "Delete?"

            )

        )

            return;


        await supabase

            .from("ideas")

            .delete()

            .eq(

                "id",

                id

            );


        window.location.href = "/";

    }





    if (

        !idea

    )

        return (

            <div>

                Loading...

            </div>

        );






    return (

        <div className="min-h-screen bg-gradient-to-b from-[#171923] to-[#0f1117] text-white">


            <div className="max-w-5xl mx-auto px-5 py-10">





                <div className="mb-10">


                    <h1

                        className="

text-3xl

md:text-4xl

font-serif

italic

"

                    >

                        Edit Idea

                    </h1>




                    <div

                        className=

                        "text-sm text-gray-400 mt-4 space-y-1"

                    >


                        <div>

                            Created:

                            {

                                new Date(

                                    idea.created_at

                                )

                                    .toLocaleString( [],
                                        {

                                            year:
                                                "numeric",

                                            month:
                                                "short",

                                            day:
                                                "numeric",

                                            hour:
                                                "2-digit",

                                            minute:
                                                "2-digit"

                                        }
                                    )

                            }

                        </div>




                        {

                            idea.edited_at && (

                                <div>

                                    Edited:

                                    {

                                        new Date(

                                            idea.edited_at

                                        )

                                            .toLocaleString( [],

                                                {

                                                    year:
                                                        "numeric",

                                                    month:
                                                        "short",

                                                    day:
                                                        "numeric",

                                                    hour:
                                                        "2-digit",

                                                    minute:
                                                        "2-digit"

                                                }
                                            )

                                    }

                                </div>

                            )

                        }



                    </div>



                </div>









                <input

                    value={

                        idea.title

                        ||

                        ""

                    }


                    onChange={

                        e =>

                            setIdea({

                                ...idea,

                                title:

                                    e.target.value

                            })

                    }


                    className="

w-full

bg-[#1b1e28]

border

border-[#2b3145]

rounded-2xl

p-5

mb-8

text-3xl

font-medium

"

                />








                <div className="grid md:grid-cols-2 gap-8">





                    <div>


                        <div className="text-sm text-gray-400 mb-2">

                            Summary

                        </div>


                        <textarea

                            value={

                                idea.summary

                                ||

                                ""

                            }


                            onChange={

                                e =>

                                    setIdea({

                                        ...idea,

                                        summary:

                                            e.target.value

                                    })

                            }


                            rows={8}

                            className="w-full bg-[#1b1e28] rounded-2xl p-5 border border-[#2b3145]"

                        />







                        <div className="text-sm text-gray-400 mt-8 mb-2">

                            Notes

                        </div>


                        <textarea

                            value={

                                idea.notes

                                ||

                                ""

                            }


                            onChange={

                                e =>

                                    setIdea({

                                        ...idea,

                                        notes:

                                            e.target.value

                                    })

                            }


                            rows={8}

                            className="w-full bg-[#1b1e28] rounded-2xl p-5 border border-[#2b3145]"

                        />


                    </div>









                    <div>


                        <div className="text-sm text-gray-400 mb-2">

                            Transcript

                        </div>


                        <textarea

                            value={

                                idea.transcript

                                ||

                                ""

                            }


                            onChange={

                                e =>

                                    setIdea({

                                        ...idea,

                                        transcript:

                                            e.target.value

                                    })

                            }


                            rows={24}

                            className="w-full bg-[#1b1e28] rounded-2xl p-5 border border-[#2b3145]"

                        />



                    </div>




                </div>










                <div className="flex gap-4 mt-10 flex-wrap">


                    <button

                        onClick={saveIdea}

                        className="bg-violet-600 px-5 py-3 rounded-2xl"

                    >

                        Save

                    </button>





                    <button

                        onClick={togglePin}

                        className="bg-yellow-600 px-5 py-3 rounded-2xl"

                    >

                        {

                            idea.pinned

                                ?

                                "Unpin"

                                :

                                "Pin"

                        }

                    </button>






                    <button

                        onClick={deleteIdea}

                        className="bg-red-600 px-5 py-3 rounded-2xl"

                    >

                        Delete

                    </button>



                </div>




            </div>

        </div>

    )

}