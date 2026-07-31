"use client";

import * as React from "react";
import { Controller, FormProvider, useFormContext } from "react-hook-form";

type FieldValues = Record<string, any>;
type FieldPath<TFieldValues extends FieldValues = FieldValues> = string &
  keyof TFieldValues;

type ControllerFieldState = {
  invalid?: boolean;
  isTouched?: boolean;
  isDirty?: boolean;
  error?: { message?: string } | null;
};

type ControllerRenderProps = {
  field: {
    name: string;
    value?: unknown;
    onChange?: (...event: any[]) => void;
    onBlur?: (...event: any[]) => void;
    ref?: React.Ref<any>;
  };
  fieldState: ControllerFieldState;
  formState: any;
};

type ControllerProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  name: TName;
  render: (props: ControllerRenderProps) => React.ReactElement;
  control?: any;
  rules?: any;
  defaultValue?: any;
} & Record<string, unknown>;

/**
 * =============================================================================
 * COMPONENT: Form (React Hook Form Helpers)
 * =============================================================================
 *
 * CATEGORY
 * --------
 * Form Infrastructure / Accessibility Wrapper
 *
 * PATTERN
 * -------
 * Context Provider / Compound Form Controls (Zero Radix UI Dependency)
 *
 * DESCRIPTION
 * -----------
 * A set of composable primitives that bridge React Hook Form state with HTML form
 * controls. Automatically manages accessible IDs (`htmlFor`, `aria-describedby`,
 * `aria-invalid`) and coordinates error messages and field labels seamlessly.
 *
 * =============================================================================
 */

/* =============================================================================
   1. UTILITY FUNCTIONS & NATIVE COMPONENTS
============================================================================= */

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

/**
 * Custom Slot component compatible with React 18 & 19.
 * Reads `ref` from child.props rather than accessing element.ref directly.
 */
const Slot = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ children, ...props }, ref) => {
    if (React.isValidElement(children)) {
      const child = children as React.ReactElement<{
        ref?: React.Ref<any>;
        [key: string]: unknown;
      }>;
      const childProps = (child.props ?? {}) as Record<string, unknown>;

      // React 19 retrieves ref directly from child.props
      const childRef = child.props?.ref ?? (child as any).ref;

      return React.cloneElement(child, {
        ...childProps,
        ...props,
        ref: ref
          ? (node: HTMLElement) => {
              if (typeof ref === "function") {
                ref(node);
              } else if (ref && "current" in ref) {
                (ref as React.MutableRefObject<HTMLElement | null>).current =
                  node;
              }

              if (typeof childRef === "function") {
                childRef(node);
              } else if (childRef && "current" in childRef) {
                (
                  childRef as React.MutableRefObject<HTMLElement | null>
                ).current = node;
              }
            }
          : childRef,
      });
    }
    return null;
  },
);
Slot.displayName = "Slot";

/**
 * Native Label replacing `@radix-ui/react-label`.
 */
const NativeLabel = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
      className,
    )}
    {...props}
  />
));
NativeLabel.displayName = "NativeLabel";

/* =============================================================================
   2. CONTEXTS & HOOKS
============================================================================= */

const Form = FormProvider;

type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  name: TName;
};

const FormFieldContext = React.createContext<FormFieldContextValue | null>(
  null,
);

type FormItemContextValue = {
  id: string;
};

const FormItemContext = React.createContext<FormItemContextValue | null>(null);

/**
 * Access field-level state and generated accessible attributes for inputs.
 */
const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext);
  const itemContext = React.useContext(FormItemContext);
  const { getFieldState, formState } = useFormContext();

  if (!fieldContext) {
    throw new Error("useFormField should be used within <FormField>");
  }

  if (!itemContext) {
    throw new Error("useFormField should be used within <FormItem>");
  }

  const fieldState = getFieldState(fieldContext.name, formState);
  const { id } = itemContext;

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  };
};

/* =============================================================================
   3. COMPONENTS
============================================================================= */

/**
 * Connects a form input to React Hook Form's Controller.
 */
const FormField = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  ...props
}: ControllerProps<TFieldValues, TName>) => {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  );
};

/**
 * Container component establishing accessible ID scope for a field group.
 */
const FormItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const id = React.useId();

  return (
    <FormItemContext.Provider value={{ id }}>
      <div ref={ref} className={cn("space-y-2", className)} {...props} />
    </FormItemContext.Provider>
  );
});
FormItem.displayName = "FormItem";

/**
 * Accessible field label automatically tied to the input ID.
 */
const FormLabel = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => {
  const { error, formItemId } = useFormField();

  return (
    <NativeLabel
      ref={ref}
      className={cn(error && "text-destructive", className)}
      htmlFor={formItemId}
      {...props}
    />
  );
});
FormLabel.displayName = "FormLabel";

/**
 * Clones its child input element and injects `id`, `aria-describedby`, and `aria-invalid`.
 */
const FormControl = React.forwardRef<
  HTMLElement,
  React.HTMLAttributes<HTMLElement>
>(({ ...props }, ref) => {
  const { error, formItemId, formDescriptionId, formMessageId } =
    useFormField();

  return (
    <Slot
      ref={ref}
      id={formItemId}
      aria-describedby={
        !error
          ? `${formDescriptionId}`
          : `${formDescriptionId} ${formMessageId}`
      }
      aria-invalid={!!error}
      {...props}
    />
  );
});
FormControl.displayName = "FormControl";

/**
 * Accessible description paragraph tied to `aria-describedby`.
 */
const FormDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => {
  const { formDescriptionId } = useFormField();

  return (
    <p
      ref={ref}
      id={formDescriptionId}
      className={cn("text-[0.8rem] text-muted-foreground", className)}
      {...props}
    />
  );
});
FormDescription.displayName = "FormDescription";

/**
 * Automatically displays validation error messages from React Hook Form.
 */
const FormMessage = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...props }, ref) => {
  const { error, formMessageId } = useFormField();
  const body = error ? String(error?.message ?? "") : children;

  if (!body) {
    return null;
  }

  return (
    <p
      ref={ref}
      id={formMessageId}
      className={cn("text-[0.8rem] font-medium text-destructive", className)}
      {...props}
    >
      {body}
    </p>
  );
});
FormMessage.displayName = "FormMessage";

export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
};


/* =============================================================================
   IMPLEMENTATION GUIDE
============================================================================= */

/*
---------------------------------------------------------
WHEN TO USE
---------------------------------------------------------
✔ Use when building complex forms with React Hook Form and Zod/Yup validation.
✔ Use when you need automatic ARIA accessibility linking (`htmlFor`, `aria-describedby`, `aria-invalid`) without boilerplate code.
✔ Use when you want clean code structure where labels, inputs, descriptions, and error messages are clearly separated components.

---------------------------------------------------------
HOW TO USE (Usage Example)
---------------------------------------------------------

import React from "react";
import { useForm } from "react-hook-form";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
} from "@/components/ui/form";

interface FormValues {
  username: string;
}

export function ProfileForm() {
  const form = useForm<FormValues>({
    defaultValues: {
      username: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    console.log("Submitted Data:", data);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6 max-w-md"
      >
        <FormField
          control={form.control}
          name="username"
          rules={{ required: "Username is required." }}
          render={({ field }) => {
            const inputValue = typeof field.value === "string" ? field.value : "";

            return (
              <FormItem>
                <FormLabel>Username</FormLabel>
                <FormControl>
                  <input
                    type="text"
                    name={field.name}
                    value={inputValue}
                    onChange={(event) => field.onChange?.(event.target.value)}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    placeholder="Enter your handle..."
                    className="w-full px-3 py-2 border rounded-md text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </FormControl>
                <FormDescription>
                  This is your public display name.
                </FormDescription>
                <FormMessage />
              </FormItem>
            );
          }}
        />

        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-green-400 rounded-md hover:bg-primary/90"
        >
          Save Profile
        </button>
      </form>
    </Form>
  );
}
*/

/* =============================================================================
   FUTURE IMPROVEMENTS
============================================================================= */

/**
 * □ Add animated presence for `<FormMessage />` using standard CSS transitions.
 * □ Extend `Slot` to support merging custom `className` props when cloning child elements.
 */
