import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "../lib/api";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  age: z.coerce.number().min(18).max(80),
  income: z.coerce.number().min(0),
  goal: z.string().min(1, "Goal is required"),
  riskTolerance: z.enum(["Low", "Moderate", "High"]),
});

export default function Onboarding() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    const res = await api.post("/users", data);
    const userId = res.data.user._id;
    localStorage.setItem("userId", userId);

    // persona based on riskTolerance from the form
    const persona =
      data.riskTolerance === "High"
        ? "Impulsive"
        : data.riskTolerance === "Low"
        ? "Disciplined"
        : "Moderate";

    await api.post("/transactions/seed", { userId, persona });

    location.href = "/dashboard";
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-md mx-auto space-y-3 p-4"
    >
      <input className="input" placeholder="Name" {...register("name")} />
      {errors.name && (
        <div className="text-sm text-rose-600">{errors.name.message}</div>
      )}

      <input
        className="input"
        placeholder="Age"
        type="number"
        {...register("age")}
      />
      {errors.age && (
        <div className="text-sm text-rose-600">{errors.age.message}</div>
      )}

      <input
        className="input"
        placeholder="Monthly Income"
        type="number"
        {...register("income")}
      />
      {errors.income && (
        <div className="text-sm text-rose-600">{errors.income.message}</div>
      )}

      <input
        className="input"
        placeholder="Goal (e.g., House downpayment)"
        {...register("goal")}
      />
      {errors.goal && (
        <div className="text-sm text-rose-600">{errors.goal.message}</div>
      )}

      <select className="select" {...register("riskTolerance")}>
        <option>Moderate</option>
        <option>Low</option>
        <option>High</option>
      </select>

      <button className="btn w-full">Create Profile</button>
    </form>
  );
}
