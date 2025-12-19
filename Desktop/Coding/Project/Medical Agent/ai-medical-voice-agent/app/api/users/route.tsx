import { currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse} from "next/server";
import {db} from "@/config/db"
import { eq } from "drizzle-orm";
import { usersTable } from "@/config/schema";

export async function POST(req: NextRequest, res: NextResponse) {       
    const user = await currentUser();

    try{
        //check if user already Exist
        const users = await db.select().from(usersTable)
        //@ts-ignore
        .where(eq(usersTable.email, user?.primaryEmailAddress?.emailAddress))
        // If not then create user
        if(users?.length == 0){
            const result = await db.insert(usersTable).values({
                //@ts-ignore
                name : user?.fullName,
                email : user?.primaryEmailAddress?.emailAddress,
                //@ts-ignore
                credits : 10}).returning({usersTable})

                 return NextResponse.json(result[0]?.usersTable);
        }
        return NextResponse.json(users[0]);

    }
    catch (e){
        return NextResponse.json(e);
    }
    
}