"use client";

import { useForm } from "react-hook-form";
import { CircleAlert, LoaderIcon, Send } from "lucide-react";
import { toast } from "sonner";
import { AnimatePresence, motion } from "motion/react";
import React from "react";
import { Block } from "@/components/block";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { NativeMagnetic } from "@/components/ui/native-magnetic-shadcnui";
import { MorphText } from "@/components/morph-text";

type ContactFormValues = {
  name: string;
  email: string;
  message: string;
};

const ContactContactFormSection = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    mode: "onChange",
  });

  const formSubmit = async (data: ContactFormValues) => {
    const promise = fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }).then(async (res) => {
      if (!res.ok) {
        throw new Error("Failed to send");
      }
      return res.json();
    });

    toast.promise(promise, {
      loading: "Sending message...",
      success: () => {
        reset();
        return "Message sent successfully";
      },
      error: "Something went wrong. Please try again.",
    });
  };

  return (
    <Block className="pt-2">
      <form
        onSubmit={handleSubmit(formSubmit)}
        noValidate
        className="flex flex-col gap-5 rounded-xl border border-neutral-200/80 bg-neutral-50/40 p-5 sm:p-8 dark:border-neutral-800/80 dark:bg-neutral-950/60"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <InputContainer>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              type="text"
              placeholder="Your name"
              aria-invalid={Boolean(errors.name)}
              {...register("name", {
                required: "Please enter your name.",
                pattern: {
                  value: /^[A-Za-zÀ-ÖØ-öø-ÿ'’\- ]{3,}$/,
                  message: "Use letters only (minimum 3 characters).",
                },
              })}
              className={
                errors.name
                  ? "border-red-400 focus:ring-red-400/30 dark:border-red-500/70"
                  : ""
              }
            />
            <FieldError message={errors.name?.message} />
          </InputContainer>

          <InputContainer>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              {...register("email", {
                required: "Please enter your email.",
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                  message: "Please enter a valid email address.",
                },
              })}
              className={
                errors.email
                  ? "border-red-400 focus:ring-red-400/30 dark:border-red-500/70"
                  : ""
              }
            />
            <FieldError message={errors.email?.message} />
          </InputContainer>
        </div>

        <InputContainer>
          <Label htmlFor="message">Message</Label>
          <Textarea
            id="message"
            placeholder="Tell me a bit about your project or idea..."
            aria-invalid={Boolean(errors.message)}
            {...register("message", {
              required: "Please enter your message.",
              minLength: {
                value: 10,
                message: "Message must be at least 10 characters.",
              },
            })}
            className={
              errors.message
                ? "border-red-400 focus:ring-red-400/30 dark:border-red-500/70"
                : ""
            }
          />
          <FieldError message={errors.message?.message} />
        </InputContainer>

        <div className="flex justify-end pt-1">
          <SubmitBtn disabled={isSubmitting}>
            <span className="inline-flex items-center gap-2">
              {isSubmitting && (
                <motion.span
                  className="inline-flex"
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 0.9,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  <LoaderIcon className="size-4" />
                </motion.span>
              )}
              <MorphText duration={340} ease={{ stiffness: 300, damping: 28 }}>
                {isSubmitting ? "Sending..." : "Send message"}
              </MorphText>
              {!isSubmitting && <Send className="size-3.5" />}
            </span>
          </SubmitBtn>
        </div>
      </form>
    </Block>
  );
};

export default ContactContactFormSection;

function FieldError({ message }: { message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          initial={{ opacity: 0, y: -4, height: 0 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={{ opacity: 0, y: -4, height: 0 }}
          transition={{ duration: 0.18 }}
          role="alert"
          className="flex items-center gap-1.5 overflow-hidden text-xs text-red-500 dark:text-red-400"
        >
          <CircleAlert className="size-3.5 shrink-0" />
          <MorphText duration={300} wrap>{message}</MorphText>
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export const InputContainer = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true }}
      transition={{ duration: 0.35 }}
      className={cn("flex flex-col gap-1.5", className)}
    >
      {children}
    </motion.div>
  );
};

export const Label = ({
  children,
  ...rest
}: React.LabelHTMLAttributes<HTMLLabelElement>) => {
  return (
    <label
      {...rest}
      className="text-vj-primary dark:text-vj-primary-dark text-xs font-medium tracking-tight"
    >
      {children}
    </label>
  );
};

export const Input = ({
  className,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & {
  className?: string;
}) => {
  return (
    <input
      {...rest}
      className={cn(
        "text-vj-primary dark:text-vj-primary-dark rounded-lg border border-neutral-200/80 bg-white px-3 py-2 text-sm transition-colors placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-2 focus:ring-neutral-400/20 focus:outline-none dark:border-neutral-800 dark:bg-neutral-900/70 dark:placeholder:text-neutral-500 dark:focus:border-neutral-600 dark:focus:ring-neutral-600/30",
        className,
      )}
    />
  );
};

export const Textarea = ({
  className,
  ...rest
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  className?: string;
}) => {
  return (
    <textarea
      {...rest}
      rows={5}
      className={cn(
        "text-vj-primary dark:text-vj-primary-dark resize-none rounded-lg border border-neutral-200/80 bg-white px-3 py-2 text-sm transition-colors placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-2 focus:ring-neutral-400/20 focus:outline-none dark:border-neutral-800 dark:bg-neutral-900/70 dark:placeholder:text-neutral-500 dark:focus:border-neutral-600 dark:focus:ring-neutral-600/30",
        className,
      )}
    />
  );
};

export function SubmitBtn({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  children: React.ReactNode;
}) {
  return (
    <NativeMagnetic className="w-full sm:w-fit">
      <Button
        type="submit"
        className={cn("w-full cursor-pointer sm:px-6", className)}
        {...props}
      >
        {children}
      </Button>
    </NativeMagnetic>
  );
}
