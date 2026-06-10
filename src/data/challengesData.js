/**
 * challengesData.js
 * Database of interactive Java coding challenges with test cases for the compiler.
 */

export const challengesData = [
  {
    id: "hello-world",
    title: "The Hello World Standard",
    difficulty: "Beginner",
    xp: 30,
    description: `### Challenge Objective
Write a Java program that outputs exactly:
\`Hello, World!\`

### Instructions
1. Inside the \`Main\` class, write a program that uses \`System.out.println\` to print the string.
2. Maintain standard indentation.
3. Make sure to check spelling and capitalization.`,
    starterCode: `public class Main {
    public static void main(String[] args) {
        // Write your code here
        
    }
}`,
    testCases: [
      {
        inputs: [],
        expectedStdout: ["Hello, World!"],
        description: "Standard program output check"
      }
    ]
  },
  {
    id: "variable-swap",
    title: "Swap Two Numbers",
    difficulty: "Beginner",
    xp: 40,
    description: `### Challenge Objective
Write a program that uses a \`Scanner\` to read two integers from standard input, swaps them, and prints them out in reversed order.

### Example
**Input:**
\`\`\`
10
20
\`\`\`
**Expected Output:**
\`\`\`
Swapped: 20 and 10
\`\`\`

### Instructions
1. Declare a \`Scanner\` object.
2. Read two integer values.
3. Use a temporary variable to swap them, or perform arithmetic swapping.
4. Print the output in the format: \`Swapped: B and A\`.`,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        // Write your code below
        
    }
}`,
    testCases: [
      {
        inputs: ["10", "20"],
        expectedStdout: ["Swapped: 20 and 10"],
        description: "Test Swapping 10 and 20"
      },
      {
        inputs: ["-5", "99"],
        expectedStdout: ["Swapped: 99 and -5"],
        description: "Test Swapping negative values"
      }
    ]
  },
  {
    id: "even-or-odd",
    title: "Even or Odd Validator",
    difficulty: "Beginner",
    xp: 50,
    description: `### Challenge Objective
Write a program that reads an integer from input and prints whether the number is **Even** or **Odd**.

### Example
- Input: \`4\` -> Output: \`Even\`
- Input: \`7\` -> Output: \`Odd\`

### Instructions
1. Read a single integer using \`Scanner\`.
2. Use the modulo operator (\`%\`) to check if the remainder when dividing by 2 is zero.
3. Print \`Even\` or \`Odd\` to stdout.`,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner input = new Scanner(System.in);
        // Write code here
        
    }
}`,
    testCases: [
      {
        inputs: ["4"],
        expectedStdout: ["Even"],
        description: "Test even number (4)"
      },
      {
        inputs: ["17"],
        expectedStdout: ["Odd"],
        description: "Test odd number (17)"
      },
      {
        inputs: ["0"],
        expectedStdout: ["Even"],
        description: "Test zero (0)"
      }
    ]
  },
  {
    id: "factorial-calc",
    title: "Factorial Calculator",
    difficulty: "Beginner",
    xp: 60,
    description: `### Challenge Objective
Write a program that calculates the factorial of a non-negative integer.

The factorial of a number \`n\` is the product of all positive integers less than or equal to \`n\`.
E.g., \`5! = 5 * 4 * 3 * 2 * 1 = 120\`.

### Instructions
1. Read a single integer \`n\` from standard input.
2. Initialize a factorial result variable to 1.
3. Loop from 1 to \`n\` (inclusive) and multiply the numbers.
4. Print the result.

### Example
- Input: \`5\` -> Output: \`120\`
- Input: \`3\` -> Output: \`6\``,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        // Write factorial calculator code
        
    }
}`,
    testCases: [
      {
        inputs: ["5"],
        expectedStdout: ["120"],
        description: "Test factorial of 5"
      },
      {
        inputs: ["0"],
        expectedStdout: ["1"],
        description: "Test factorial of 0 (defined as 1)"
      },
      {
        inputs: ["6"],
        expectedStdout: ["720"],
        description: "Test factorial of 6"
      }
    ]
  },
  {
    id: "simple-class",
    title: "Build a Dog Class",
    difficulty: "Intermediate",
    xp: 80,
    description: `### Challenge Objective
Implement a \`Dog\` class and create an instance of it inside the main execution.

### Requirements:
1. Define a class named \`Dog\` (outside or inside \`Main\` file).
2. It should have two fields: \`String name\` and \`int age\`.
3. Create a constructor: \`Dog(String name, int age)\`.
4. It should have a method: \`void bark()\` which prints \`Woof! My name is [name]\`.
5. Inside \`Main.main\`, read the dog's name (String) and age (int) from input.
6. Instantiate a \`Dog\` object, and call its \`bark()\` method.

### Example
**Input:**
\`\`\`
Buddy
3
\`\`\`
**Output:**
\`\`\`
Woof! My name is Buddy
\`\`\``,
    starterCode: `import java.util.Scanner;

// Declare your Dog class here

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Read input, instantiate Dog, call bark()
        
    }
}`,
    testCases: [
      {
        inputs: ["Buddy", "3"],
        expectedStdout: ["Woof! My name is Buddy"],
        description: "Test Dog class with Buddy"
      },
      {
        inputs: ["Max", "5"],
        expectedStdout: ["Woof! My name is Max"],
        description: "Test Dog class with Max"
      }
    ]
  }
];
