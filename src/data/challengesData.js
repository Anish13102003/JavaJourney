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
Read two integers from standard input, swap them, and print in reversed order.

### Example
**Input:**
\`\`\`
10
20
\`\`\`
**Output:**
\`\`\`
Swapped: 20 and 10
\`\`\`

### Instructions
1. Read two integers using Scanner.
2. Use a temp variable (or arithmetic) to swap.
3. Print: \`Swapped: B and A\``,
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
        description: "Swap 10 and 20"
      },
      {
        inputs: ["-5", "99"],
        expectedStdout: ["Swapped: 99 and -5"],
        description: "Swap negative values"
      }
    ]
  },
  {
    id: "even-or-odd",
    title: "Even or Odd Validator",
    difficulty: "Beginner",
    xp: 50,
    description: `### Challenge Objective
Read an integer and print whether it is **Even** or **Odd**.

### Example
- Input: \`4\` -> Output: \`Even\`
- Input: \`7\` -> Output: \`Odd\`

### Instructions
1. Read one integer using Scanner.
2. Use the modulo operator (%).
3. Print \`Even\` or \`Odd\`.`,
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
        description: "Even number (4)"
      },
      {
        inputs: ["17"],
        expectedStdout: ["Odd"],
        description: "Odd number (17)"
      },
      {
        inputs: ["0"],
        expectedStdout: ["Even"],
        description: "Zero is Even"
      }
    ]
  },
  {
    id: "factorial-calc",
    title: "Factorial Calculator",
    difficulty: "Beginner",
    xp: 60,
    description: `### Challenge Objective
Calculate the factorial of a non-negative integer n.

\`n! = n * (n-1) * ... * 1\`, and \`0! = 1\`.

### Instructions
1. Read a single integer n.
2. Use a loop to compute the factorial.
3. Print the result.

### Example
- Input: \`5\` -> Output: \`120\`
- Input: \`0\` -> Output: \`1\``,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        // Write factorial calculator
        
    }
}`,
    testCases: [
      {
        inputs: ["5"],
        expectedStdout: ["120"],
        description: "Factorial of 5"
      },
      {
        inputs: ["0"],
        expectedStdout: ["1"],
        description: "Factorial of 0 is 1"
      },
      {
        inputs: ["6"],
        expectedStdout: ["720"],
        description: "Factorial of 6"
      }
    ]
  },
  {
    id: "simple-class",
    title: "Build a Dog Class",
    difficulty: "Intermediate",
    xp: 80,
    description: `### Challenge Objective
Implement a \`Dog\` class with a constructor and a \`bark()\` method.

### Requirements
1. Class \`Dog\` with fields: \`String name\` and \`int age\`.
2. Constructor: \`Dog(String name, int age)\`.
3. Method: \`void bark()\` prints \`Woof! My name is [name]\`.
4. Read name and age from input, instantiate Dog, call bark().

### Example
**Input:** \`Buddy\` then \`3\`
**Output:** \`Woof! My name is Buddy\``,
    starterCode: `import java.util.Scanner;

// Declare Dog class here

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Instantiate Dog, call bark()
        
    }
}`,
    testCases: [
      {
        inputs: ["Buddy", "3"],
        expectedStdout: ["Woof! My name is Buddy"],
        description: "Dog class with Buddy"
      },
      {
        inputs: ["Max", "5"],
        expectedStdout: ["Woof! My name is Max"],
        description: "Dog class with Max"
      }
    ]
  },
  {
    id: "sum-array",
    title: "Array Sum & Average",
    difficulty: "Beginner",
    xp: 55,
    description: `### Challenge Objective
Read N integers, then print their sum and integer average.

### Instructions
1. Read count N.
2. Read N integers (one per line).
3. Print \`Sum: X\` then \`Average: X\`.

### Example (N=4, values: 10 20 30 40)
\`\`\`
Sum: 100
Average: 25
\`\`\``,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        // Read N, then N integers
        
    }
}`,
    testCases: [
      {
        inputs: ["4", "10", "20", "30", "40"],
        expectedStdout: ["Sum: 100", "Average: 25"],
        description: "Sum/avg of [10,20,30,40]"
      },
      {
        inputs: ["3", "7", "3", "2"],
        expectedStdout: ["Sum: 12", "Average: 4"],
        description: "Sum/avg of [7,3,2]"
      }
    ]
  },
  {
    id: "fizzbuzz",
    title: "FizzBuzz Classic",
    difficulty: "Beginner",
    xp: 45,
    description: `### Challenge Objective
Print numbers from 1 to N with FizzBuzz rules:
- Divisible by 3 → \`Fizz\`
- Divisible by 5 → \`Buzz\`
- Divisible by both → \`FizzBuzz\`
- Otherwise → the number itself

### Example (N=5)
\`\`\`
1
2
Fizz
4
Buzz
\`\`\``,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        // FizzBuzz logic
        
    }
}`,
    testCases: [
      {
        inputs: ["5"],
        expectedStdout: ["1", "2", "Fizz", "4", "Buzz"],
        description: "FizzBuzz N=5"
      },
      {
        inputs: ["15"],
        expectedStdout: ["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"],
        description: "FizzBuzz N=15"
      }
    ]
  },
  {
    id: "palindrome",
    title: "Palindrome Checker",
    difficulty: "Intermediate",
    xp: 70,
    description: `### Challenge Objective
Check if a word reads the same forwards and backwards.

### Instructions
1. Read a single word.
2. Print \`Yes\` if palindrome, \`No\` if not.

### Example
- Input: \`racecar\` -> Output: \`Yes\`
- Input: \`hello\` -> Output: \`No\``,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String word = scanner.next();
        // Check palindrome
        
    }
}`,
    testCases: [
      {
        inputs: ["racecar"],
        expectedStdout: ["Yes"],
        description: "racecar is palindrome"
      },
      {
        inputs: ["hello"],
        expectedStdout: ["No"],
        description: "hello is not palindrome"
      },
      {
        inputs: ["level"],
        expectedStdout: ["Yes"],
        description: "level is palindrome"
      }
    ]
  },
  {
    id: "grade-calculator",
    title: "Grade Calculator",
    difficulty: "Beginner",
    xp: 50,
    description: `### Challenge Objective
Map a numeric score to a letter grade.

### Grading Scale
- 90-100 → \`A\`
- 80-89  → \`B\`
- 70-79  → \`C\`
- 60-69  → \`D\`
- 0-59   → \`F\`

### Example
- Input: \`92\` -> Output: \`A\`
- Input: \`73\` -> Output: \`C\``,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int score = scanner.nextInt();
        // Determine and print letter grade
        
    }
}`,
    testCases: [
      {
        inputs: ["92"],
        expectedStdout: ["A"],
        description: "92 -> A"
      },
      {
        inputs: ["73"],
        expectedStdout: ["C"],
        description: "73 -> C"
      },
      {
        inputs: ["55"],
        expectedStdout: ["F"],
        description: "55 -> F"
      },
      {
        inputs: ["85"],
        expectedStdout: ["B"],
        description: "85 -> B"
      }
    ]
  },
  {
    id: "fibonacci",
    title: "Fibonacci Sequence",
    difficulty: "Intermediate",
    xp: 75,
    description: `### Challenge Objective
Print the first N Fibonacci numbers, one per line.

Sequence: \`0, 1, 1, 2, 3, 5, 8, 13...\`

### Example (N=7)
\`\`\`
0
1
1
2
3
5
8
\`\`\``,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        // Print first n Fibonacci numbers
        
    }
}`,
    testCases: [
      {
        inputs: ["7"],
        expectedStdout: ["0", "1", "1", "2", "3", "5", "8"],
        description: "First 7 Fibonacci numbers"
      },
      {
        inputs: ["1"],
        expectedStdout: ["0"],
        description: "First Fibonacci number"
      },
      {
        inputs: ["5"],
        expectedStdout: ["0", "1", "1", "2", "3"],
        description: "First 5 Fibonacci numbers"
      }
    ]
  },
  {
    id: "reverse-number",
    title: "Reverse a Number",
    difficulty: "Beginner",
    xp: 45,
    description: `### Challenge Objective
Reverse the digits of a given integer.

### Instructions
1. Read one integer.
2. Reverse its digits.
3. Print the reversed number.

### Example
- Input: \`12345\` -> Output: \`54321\`
- Input: \`100\` -> Output: \`1\` (leading zeros dropped)

### Hint
Use \`n % 10\` to get last digit, \`n / 10\` to remove it. Repeat until 0.`,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        // Reverse digits of n
        
    }
}`,
    testCases: [
      {
        inputs: ["12345"],
        expectedStdout: ["54321"],
        description: "Reverse 12345"
      },
      {
        inputs: ["100"],
        expectedStdout: ["1"],
        description: "100 reversed = 1"
      },
      {
        inputs: ["7"],
        expectedStdout: ["7"],
        description: "Single digit"
      }
    ]
  },
  {
    id: "prime-check",
    title: "Prime Number Checker",
    difficulty: "Beginner",
    xp: 60,
    description: `### Challenge Objective
Determine if a given positive integer is **prime**.

A prime has no divisors other than 1 and itself.

### Instructions
1. Read a positive integer.
2. Print \`Prime\` or \`Not Prime\`.

### Example
- Input: \`7\` -> Output: \`Prime\`
- Input: \`12\` -> Output: \`Not Prime\`

### Hint
Check divisors from 2 to sqrt(n).`,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        // Check if n is prime
        
    }
}`,
    testCases: [
      {
        inputs: ["7"],
        expectedStdout: ["Prime"],
        description: "7 is prime"
      },
      {
        inputs: ["12"],
        expectedStdout: ["Not Prime"],
        description: "12 is not prime"
      },
      {
        inputs: ["1"],
        expectedStdout: ["Not Prime"],
        description: "1 is not prime"
      },
      {
        inputs: ["2"],
        expectedStdout: ["Prime"],
        description: "2 is the smallest prime"
      }
    ]
  },
  {
    id: "temperature-converter",
    title: "Temperature Converter",
    difficulty: "Beginner",
    xp: 35,
    description: `### Challenge Objective
Convert Celsius to Fahrenheit.

### Formula
\`F = (C × 9/5) + 32\`

### Instructions
1. Read a decimal number (Celsius).
2. Calculate Fahrenheit.
3. Print as: \`X.X F\` (1 decimal place).

### Example
- Input: \`100.0\` -> Output: \`212.0 F\`
- Input: \`0.0\` -> Output: \`32.0 F\``,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        double celsius = scanner.nextDouble();
        // Convert to Fahrenheit, print "X.X F"
        
    }
}`,
    testCases: [
      {
        inputs: ["100.0"],
        expectedStdout: ["212.0 F"],
        description: "Boiling point"
      },
      {
        inputs: ["0.0"],
        expectedStdout: ["32.0 F"],
        description: "Freezing point"
      },
      {
        inputs: ["37.0"],
        expectedStdout: ["98.6 F"],
        description: "Body temperature"
      }
    ]
  },
  {
    id: "string-reverse",
    title: "Reverse a String",
    difficulty: "Beginner",
    xp: 40,
    description: `### Challenge Objective
Read a word and print it reversed.

### Instructions
1. Read one word from input.
2. Reverse all characters.
3. Print reversed string.

### Example
- Input: \`hello\` -> Output: \`olleh\`
- Input: \`Java\` -> Output: \`avaJ\`

### Hint
Loop from the last character to the first, or use StringBuilder reverse().`,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String word = scanner.next();
        // Reverse and print the word
        
    }
}`,
    testCases: [
      {
        inputs: ["hello"],
        expectedStdout: ["olleh"],
        description: "Reverse hello"
      },
      {
        inputs: ["Java"],
        expectedStdout: ["avaJ"],
        description: "Reverse Java"
      },
      {
        inputs: ["a"],
        expectedStdout: ["a"],
        description: "Single char"
      }
    ]
  },
  {
    id: "min-max",
    title: "Find Min and Max",
    difficulty: "Beginner",
    xp: 55,
    description: `### Challenge Objective
Read N numbers and find the minimum and maximum values.

### Instructions
1. Read integer N.
2. Read N integers one per line.
3. Print \`Min: X\` then \`Max: X\`.

### Example (N=5, values: 3 7 1 9 4)
\`\`\`
Min: 1
Max: 9
\`\`\``,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        // Find and print min and max
        
    }
}`,
    testCases: [
      {
        inputs: ["5", "3", "7", "1", "9", "4"],
        expectedStdout: ["Min: 1", "Max: 9"],
        description: "Min/Max of [3,7,1,9,4]"
      },
      {
        inputs: ["3", "10", "10", "10"],
        expectedStdout: ["Min: 10", "Max: 10"],
        description: "All same"
      },
      {
        inputs: ["1", "42"],
        expectedStdout: ["Min: 42", "Max: 42"],
        description: "Single element"
      }
    ]
  },
  {
    id: "power-calc",
    title: "Power Calculator",
    difficulty: "Beginner",
    xp: 50,
    description: `### Challenge Objective
Calculate base^exponent using a loop (no Math.pow).

### Instructions
1. Read two integers: \`base\` and \`exponent\` (>= 0).
2. Compute base^exponent with a loop.
3. Print the result.

### Example
- Input: \`2\` then \`10\` -> Output: \`1024\`
- Input: \`5\` then \`0\` -> Output: \`1\``,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int base = scanner.nextInt();
        int exponent = scanner.nextInt();
        // Compute base^exponent without Math.pow
        
    }
}`,
    testCases: [
      {
        inputs: ["2", "10"],
        expectedStdout: ["1024"],
        description: "2^10 = 1024"
      },
      {
        inputs: ["3", "4"],
        expectedStdout: ["81"],
        description: "3^4 = 81"
      },
      {
        inputs: ["5", "0"],
        expectedStdout: ["1"],
        description: "5^0 = 1"
      }
    ]
  },
  {
    id: "count-vowels",
    title: "Count Vowels",
    difficulty: "Beginner",
    xp: 45,
    description: `### Challenge Objective
Count all vowels (a, e, i, o, u — case-insensitive) in a string.

### Instructions
1. Read one line of text.
2. Count vowel characters.
3. Print: \`Vowels: X\`

### Example
- Input: \`Hello World\` -> Output: \`Vowels: 3\`
- Input: \`Java\` -> Output: \`Vowels: 2\`
- Input: \`rhythm\` -> Output: \`Vowels: 0\``,
    starterCode: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String text = scanner.nextLine();
        // Count a,e,i,o,u (case-insensitive), print Vowels: X
        
    }
}`,
    testCases: [
      {
        inputs: ["Hello World"],
        expectedStdout: ["Vowels: 3"],
        description: "Vowels in Hello World"
      },
      {
        inputs: ["Java"],
        expectedStdout: ["Vowels: 2"],
        description: "Vowels in Java"
      },
      {
        inputs: ["rhythm"],
        expectedStdout: ["Vowels: 0"],
        description: "No vowels in rhythm"
      }
    ]
  }
];
