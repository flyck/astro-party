import { db, Tasks } from "astro:db";
import type { APIRoute } from "astro";
import * as z from "zod";
import { ToastError, toastResponse } from "./../../../utils/toast";
import {
  getPartyIdOrThrowToast,
  validateFormOrThrowToast,
} from "./../../../utils/utils";

export const POST: APIRoute = async ({ request }) => {
  const inputSchema = z.object({
    title: z.string().min(1).max(100),
    description: z.string().max(100),
    assignee: z
      .string()
      .transform((p) => (p.length > 0 ? Number.parseInt(p, 10) : null)),
  });

  try {
    const id = getPartyIdOrThrowToast(request);
    const parsedInput = await validateFormOrThrowToast(request, inputSchema);

    const newTask = { ...parsedInput, partyId: id, status: "TODO" };
    console.info("Creating new task: " + JSON.stringify(newTask));

    const insertResult = await db.insert(Tasks).values([newTask]);

    console.info("Insert result: " + JSON.stringify(insertResult));

    return new Response(JSON.stringify({ message: "Task created" }), {
      status: 200,
      headers: {
        "hx-redirect": "tasks",
      },
    });
  } catch (error) {
    console.log(error);
    if (error instanceof ToastError) {
      return toastResponse(error);
    }
    return toastResponse(
      new ToastError("danger", "Something went wrong. :(", 500),
    );
  }
};
