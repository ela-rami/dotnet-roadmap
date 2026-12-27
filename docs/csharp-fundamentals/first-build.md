# Lesson 1 · Which build is running?

**Phone · 5–10 minutes** for the prediction and explanation. **PC · 15–25 minutes** for the experiment. These are estimates. Pause at any point and tell the tutor the last case you tried and its result.

**Step 1 is complete** when you can reproduce all four lab results and explain independently why case 2 combines an old label with a new machine ID.

A machine monitor still prints an old status after you edit the source. Before changing the machine connection, can you tell which program actually ran?

## Predict first

Assume a standard .NET console project, the same Debug configuration throughout and no automatic rebuild by the editor. The first successful build contains this line:

```csharp
Console.WriteLine("Line 4: idle");
```

You save a change from `idle` to `running`. Without doing anything else, you execute these commands in order:

```sh
dotnet run --no-build
dotnet run
dotnet run --no-build
```

Predict the three messages. Which command changes what the last one prints?

??? success "Check your prediction"
    The statuses are **idle → running → running**. The first command uses the previous build. The second builds the changed project and runs it. The third uses that updated output. A saved edit alone does not replace the compiled program.

## From a source file to a process

The **SDK** provides development tools, including the compiler and build tools. The **runtime** executes the application. In a typical managed build, the C# compiler produces an assembly containing intermediate language (IL) and metadata. During execution the runtime can use its just-in-time compiler to translate methods into native instructions as needed.

The key distinction is **when each input is read**. A string literal is part of the compiled program. A command-line argument is supplied when a process starts. That difference makes a useful diagnostic test.

| Command | What it does in this project |
| --- | --- |
| `dotnet build` | Updates build output as needed without starting the app. |
| `dotnet run` | Builds as needed, then starts the app. |
| `dotnet run --no-build` | Skips building and restoring. Requires compatible output already on disk. |
| `dotnet run --no-build -- A7` | Passes A7 to the existing app as its first argument. |

**Phone stopping point:** Explain in English why restarting a process might leave the old message unchanged. Save the experiment for your PC.

## PC lab · Separate a build label from a machine ID

Use a fresh directory with the .NET SDK installed. Run each command separately.

```sh
dotnet new console -o BuildProbe
cd BuildProbe
```

Replace the template in `Program.cs` with your own code. Print a fixed build label followed by the first machine ID supplied at startup. Use `unknown` if no ID is supplied. Format the output exactly as in the table.

??? tip "Hint if stuck"
    Top-level statements can read the string array `args`. Check its length before accessing the first element.

Start with label `v1`. Run the cases **in order**. Edit only the label where indicated. Stop if a build fails.

| Step | Action | Expected line |
| --- | --- | --- |
| 1 | `dotnet run -- A7` | `v1 A7` |
| 2 | Change label to `v2`, save, run `dotnet run --no-build -- B2` | `v1 B2` |
| 3 | `dotnet run -- B2` | `v2 B2` |
| 4 | `dotnet run --no-build` | `v2 unknown` |

For review, share your code, observed lines and a two-sentence explanation of step 2. If a line differs, include the first mismatch. The tutor will check the reasoning and the missing-input case.

## Quick reference

When output looks stale, check the project path, configuration, last successful build and startup arguments. For later recall, predict what would happen if the next edit introduced a syntax error and you ran the last successful build directly.

[Microsoft · dotnet run](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-run) · [Managed execution](https://learn.microsoft.com/en-us/dotnet/standard/managed-execution-process) · [Existing deeper notes](01-how-a-csharp-program-runs.md) · [Checklist and video options](index.md)
