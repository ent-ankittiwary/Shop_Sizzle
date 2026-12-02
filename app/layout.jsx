import { Outfit } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import {
  ClerkProvider} from "@clerk/nextjs";
import { ImageKitProvider } from "@imagekit/next";
import StoreProvider from "./StoreProvider";

const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
});

export const metadata = {
  title: "GoCart. - Shop smarter",
  description: "GoCart. - Shop smarter",
};

  const imageKitUrlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;


export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${outfit.className} antialiased`}>
           <ImageKitProvider urlEndpoint={imageKitUrlEndpoint ?? ""}>
          <StoreProvider>
            <Toaster />
            {children}
          </StoreProvider>
          </ImageKitProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
