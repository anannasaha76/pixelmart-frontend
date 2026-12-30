import { betterAuth } from "better-auth"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { MongoClient } from "mongodb"

const dbUri = process.env.BETTER_AUTH_DB_URI

if (!dbUri) {
  throw new Error("Missing BETTER_AUTH_DB_URI environment variable")
}

const globalForMongo = globalThis as unknown as {
  __pixelmartMongoClient?: MongoClient
}

const client =
  globalForMongo.__pixelmartMongoClient ?? new MongoClient(dbUri)

if (process.env.NODE_ENV !== "production") {
  globalForMongo.__pixelmartMongoClient = client
}

const db = client.db(process.env.MONGODB_DB_NAME || "pixelmartdb")

const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    requireEmailVerification: false,
    autoSignIn: true,
  },
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "Buyer",
        input: false,
      },
      status: {
        type: "string",
        defaultValue: "Active",
        input: false,
      },
    },
  },
})
