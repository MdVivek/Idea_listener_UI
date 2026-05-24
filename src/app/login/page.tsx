"use client";

import { useState }
    from "react";

import {

    supabase

}

    from "@/lib/supabase";


export default function Login() {


    const [

        email,
        setEmail

    ]

        =

        useState(

            ""

        );



    const [

        password,
        setPassword

    ]

        =

        useState(

            ""

        );





    async function login() {


        const {

            error

        }

            =

            await supabase.auth.signInWithPassword({

                email,

                password

            });



        if (

            error

        ) {

            alert(

                error.message

            );

        } else {

            window.location.href = "/";

        }


    }






    return (

        <div

            className="

min-h-screen

bg-black

flex

items-center

justify-center

"

        >


            <div

                className="

bg-[#1b1e28]

p-8

rounded-3xl

w-96

"

            >



                <h1

                    className="

text-3xl

text-white

mb-6

"

                >

                    Login

                </h1>







                <input

                    placeholder="Email"

                    value={

                        email

                    }


                    onChange={

                        e =>

                            setEmail(

                                e.target.value

                            )

                    }


                    className="

w-full

mb-4

p-3

rounded

"

                />







                <input

                    type="password"

                    placeholder="Password"

                    value={

                        password

                    }


                    onChange={

                        e =>

                            setPassword(

                                e.target.value

                            )

                    }


                    className="

w-full

mb-6

p-3

rounded

"

                />








                <button

                    onClick={

                        login

                    }


                    className="

bg-violet-600

px-5

py-3

rounded-xl

w-full

text-white

"

                >

                    Login

                </button>



            </div>

        </div>

    )


}