/**
 * JavaInterpreter.js
 * A lightweight client-side Java interpreter that converts a subset of Java code
 * into runnable JavaScript, executes it safely with loop protection, and collects
 * stdout and Scanner inputs.
 */

export function runJavaCode(javaCode, inputs = []) {
  const stdout = [];
  const stderr = [];
  let inputIndex = 0;

  // Scanner mock implementation
  class ScannerMock {
    next() {
      if (inputIndex < inputs.length) {
        return inputs[inputIndex++];
      }
      return "";
    }
    nextLine() {
      return this.next();
    }
    nextInt() {
      return parseInt(this.next(), 10) || 0;
    }
    nextDouble() {
      return parseFloat(this.next()) || 0.0;
    }
    nextBoolean() {
      return this.next().toLowerCase() === "true";
    }
  }

  // Console mock implementation
  const consoleMock = {
    log: (...args) => {
      stdout.push(args.join(" "));
    },
    print: (...args) => {
      if (stdout.length === 0) {
        stdout.push(args.join(" "));
      } else {
        stdout[stdout.length - 1] += args.join(" ");
      }
    }
  };

  try {
    // 1. Basic checks
    if (!javaCode.includes("class")) {
      throw new Error("Compilation Error: No class defined. Java programs require at least one class.");
    }
    if (!javaCode.includes("main") || !javaCode.includes("String")) {
      throw new Error("Compilation Error: Main method 'public static void main(String[] args)' not found.");
    }

    // 2. Pre-process and transpile Java code to Javascript
    let jsCode = javaCode;

    // Clean comments
    jsCode = jsCode.replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/.*$/gm, '$1');

    // Replace System.out.println
    jsCode = jsCode.replace(/System\.out\.println\s*\((.*?)\);/g, "__console.log($1);");
    // Replace System.out.print
    jsCode = jsCode.replace(/System\.out\.print\s*\((.*?)\);/g, "__console.print($1);");

    // Replace Scanner declarations
    jsCode = jsCode.replace(/Scanner\s+\w+\s*=\s*new\s+Scanner\s*\(\s*System\.in\s*\)\s*;/g, "let scanner = new __Scanner();");
    // Replace Scanner usage (common variable names scanner, input, in)
    jsCode = jsCode.replace(/\b(scanner|input|in)\.nextInt\(\)/g, "scanner.nextInt()");
    jsCode = jsCode.replace(/\b(scanner|input|in)\.nextDouble\(\)/g, "scanner.nextDouble()");
    jsCode = jsCode.replace(/\b(scanner|input|in)\.nextLine\(\)/g, "scanner.nextLine()");
    jsCode = jsCode.replace(/\b(scanner|input|in)\.next\(\)/g, "scanner.next()");
    jsCode = jsCode.replace(/\b(scanner|input|in)\.nextBoolean\(\)/g, "scanner.nextBoolean()");

    // Replace Array creations
    // int[] arr = new int[5]; -> let arr = new Array(5).fill(0);
    jsCode = jsCode.replace(/(?:int|double|float|long|short|byte|boolean|char|String)\[\]\s+(\w+)\s*=\s*new\s+(?:int|double|float|long|short|byte|boolean|char|String)\[(.*?)\]\s*;/g, "let $1 = new Array($2).fill(0);");
    // int[] arr = {1, 2, 3}; -> let arr = [1, 2, 3];
    jsCode = jsCode.replace(/(?:int|double|float|long|short|byte|boolean|char|String)\[\]\s+(\w+)\s*=\s*\{(.*?)\}\s*;/g, "let $1 = [$2];");

    // Replace basic primitive declarations
    // Format: double price = 10.99; -> let price = 10.99;
    // We avoid matching keywords like "return", "class", etc.
    jsCode = jsCode.replace(/\b(?:int|double|float|long|short|byte|boolean|char|String|var)\s+(\w+)\s*=\s*(.*?);/g, "let $1 = $2;");
    // Format: int x; -> let x;
    jsCode = jsCode.replace(/\b(?:int|double|float|long|short|byte|boolean|char|String)\s+(\w+)\s*;/g, "let $1;");

    // Transpile loops: for(int i=0;...) -> for(let i=0;...)
    jsCode = jsCode.replace(/for\s*\(\s*(?:int|double|float|long|short|byte|boolean|char|String|var)\s+(\w+)/g, "for (let $1");

    // Class parsing and Constructor / Method conversion
    // Java constructors have same name as class. We can find classes and rewrite constructors.
    const classRegex = /class\s+(\w+)\s*\{/g;
    let match;
    const classes = [];
    while ((match = classRegex.exec(jsCode)) !== null) {
      classes.push(match[1]);
    }

    classes.forEach(className => {
      // Find constructor: className(...) { and replace with constructor(...) {
      const constructorRegex = new RegExp(`\\b${className}\\s*\\(([^)]*)\\)\\s*\\{`, 'g');
      jsCode = jsCode.replace(constructorRegex, "constructor($1) {");
    });

    // Replace Java method definitions (non-constructors, non-main)
    // E.g., void bark() -> bark()
    // E.g., int add(int a, int b) -> add(a, b)
    // Avoid modifying main method
    jsCode = jsCode.replace(/\b(?:public|private|protected|static|\s)*(?:void|int|double|float|long|short|byte|char|String|boolean|\w+)\s+(\w+)\s*\((.*?)\)\s*\{/g, (match, methodName, args) => {
      if (methodName === "main") {
        return "main(args) {";
      }
      // Clean args type annotations, e.g. "int a, String b" -> "a, b"
      const cleanArgs = args.replace(/(?:int|double|float|long|short|byte|boolean|char|String)\s+(\w+)/g, "$1");
      return `${methodName}(${cleanArgs}) {`;
    });

    // String operations mappings
    // .length() -> .length (JavaScript uses .length property for strings)
    // We do a simple replacement for string length calls
    jsCode = jsCode.replace(/\.length\(\)/g, ".length");

    // 3. Prevent infinite loops (Instrument for loop control)
    // Inject a counter check in all loops
    let loopId = 0;
    const loopCheckCode = `
      if (__loopCount++ > 50000) {
        throw new Error("Time Limit Exceeded: Infinite loop detected or program execution took too long!");
      }
    `;
    
    // Inject loopCount tracker at the beginning of main execution
    // Locate the start of loops: while, for, do-while and inject checking code
    jsCode = jsCode.replace(/(\bwhile\s*\(.*?\)\s*\{|\bfor\s*\(.*?\)\s*\{|\bdo\s*\{)/g, (match) => {
      return `${match} ${loopCheckCode}`;
    });

    // 4. Wrap and run the code
    // We find the main class and call its main method.
    // If multiple classes, we find the one with main method.
    let mainClass = classes[0] || "Main";
    // Check which class has main method
    classes.forEach(cls => {
      const classBodyStart = jsCode.indexOf(`class ${cls}`);
      if (classBodyStart !== -1) {
        const nextMain = jsCode.indexOf("main", classBodyStart);
        // simple heuristic: if main is found after class definition
        if (nextMain !== -1 && (classes.length === 1 || nextMain - classBodyStart < 2000)) {
          mainClass = cls;
        }
      }
    });

    const executionWrapper = `
      let __loopCount = 0;
      ${jsCode}
      
      // Instantiate and run
      try {
        const programInstance = new ${mainClass}();
        if (typeof programInstance.main === 'function') {
          programInstance.main([]);
        } else if (typeof ${mainClass}.main === 'function') {
          ${mainClass}.main([]);
        } else {
          throw new Error("main method not found in class ${mainClass}");
        }
      } catch (err) {
        throw err;
      }
    `;

    // Safe execution sandbox
    const runner = new Function("__console", "__Scanner", executionWrapper);
    runner(consoleMock, ScannerMock);

  } catch (error) {
    stderr.push(error.message);
  }

  return {
    success: stderr.length === 0,
    stdout: stdout,
    stderr: stderr
  };
}
