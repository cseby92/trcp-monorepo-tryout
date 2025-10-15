import express from "express";
import cors, {type CorsOptions} from 'cors';
import {initTRPC, TRPCError} from "@trpc/server";
import * as trpcExpress from "@trpc/server/adapters/express";
import { z } from "zod";

const t = initTRPC.create();


const users : Record<number, {name: string, age: number}> = {
    1 : {name: 'cica', age: 10},
    2 : {name: 'kacsa', age: 11},
    3 : {name: 'liba', age: 12}
}
let nextId = 4;
export const appRouter = t.router({
    getUserIds: t.procedure.query(() => {
        const ids = Object.keys(users).map((id) => Number(id));
        ids.push(9999999); //add error option
        return ids;
    }),
    findUserById: t.procedure.input(z.number().int().positive()).query(({ input }) => {
        const user = users[input];
        if (!user) {
            throw new TRPCError({
                code: "NOT_FOUND",
                message: `User with ID ${input} not found`,
            });
        }

        return user;
    }),
    addUser: t.procedure
        .input(
            z.object({
                name: z.string(),
                age: z.number().int().positive(),
            })
        )
        .mutation(({ input }) => {
            const id = nextId++;
            users[id] = { name: input.name, age: input.age };
            return { id, ...users[id] };
        }),});

export type AppRouter = typeof appRouter;


const app = express();
app.use(cors({
    origin: 'http://localhost:5173',
} as CorsOptions));

app.use(
    "/trpc",
    trpcExpress.createExpressMiddleware({
        router: appRouter,
        createContext: () => ({}),
    })
);

app.listen(4000, () => {
    console.log("tRCP Server running on port 4000");
})