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
        return String(inputs[inputIndex++]).trim();
      }
      return "";
    }
    nextLine() {
      return this.next();
    }
    nextInt() {
      const val = parseInt(this.next(), 10);
      return isNaN(val) ? 0 : val;
    }
    nextDouble() {
      const val = parseFloat(this.next());
      return isNaN(val) ? 0.0 : val;
    }
    nextFloat() {
      return this.nextDouble();
    }
    nextLong() {
      return this.nextInt();
    }
    nextBoolean() {
      return this.next().toLowerCase() === "true";
    }
    hasNext() {
      return inputIndex < inputs.length;
    }
    hasNextInt() {
      return inputIndex < inputs.length;
    }
    close() {}
  }

  // Console mock implementation
  const consoleMock = {
    log: (...args) => {
      stdout.push(args.map(a => String(a)).join(" "));
    },
    print: (...args) => {
      const text = args.map(a => String(a)).join(" ");
      if (stdout.length === 0) {
        stdout.push(text);
      } else {
        stdout[stdout.length - 1] += text;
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

    // Remove import statements (not needed in JS)
    jsCode = jsCode.replace(/^import\s+.*?;\s*$/gm, '');

    // Clean comments (single-line and multi-line)
    jsCode = jsCode.replace(/\/\*[\s\S]*?\*\//g, '');
    jsCode = jsCode.replace(/([^\\:]|^)\/\/.*$/gm, '$1');

    // Replace System.out.println with concatenation support
    jsCode = jsCode.replace(/System\.out\.println\s*\(([\s\S]*?)\);\s*/g, "__console.log($1);\n");
    // Replace System.out.print (no newline)
    jsCode = jsCode.replace(/System\.out\.print\s*\(([\s\S]*?)\);\s*/g, "__console.print($1);\n");
    // Replace System.out.printf
    jsCode = jsCode.replace(/System\.out\.printf\s*\(([\s\S]*?)\);\s*/g, "__console.log($1);\n");

    // Replace Scanner declarations — support any variable name
    jsCode = jsCode.replace(/Scanner\s+(\w+)\s*=\s*new\s+Scanner\s*\(\s*System\.in\s*\)\s*;/g, (match, varName) => {
      return `let ${varName} = new __Scanner();`;
    });

    // Replace Scanner method calls — support many variable names
    const scannerMethodReplace = (code) => {
      // Match any identifier followed by scanner methods
      code = code.replace(/\b(\w+)\.nextInt\(\)/g, (match, varName) => {
        return `${varName}.nextInt()`;
      });
      code = code.replace(/\b(\w+)\.nextDouble\(\)/g, (match, varName) => {
        return `${varName}.nextDouble()`;
      });
      code = code.replace(/\b(\w+)\.nextFloat\(\)/g, (match, varName) => {
        return `${varName}.nextFloat()`;
      });
      code = code.replace(/\b(\w+)\.nextLong\(\)/g, (match, varName) => {
        return `${varName}.nextLong()`;
      });
      code = code.replace(/\b(\w+)\.nextLine\(\)/g, (match, varName) => {
        return `${varName}.nextLine()`;
      });
      code = code.replace(/\b(\w+)\.next\(\)/g, (match, varName) => {
        return `${varName}.next()`;
      });
      code = code.replace(/\b(\w+)\.nextBoolean\(\)/g, (match, varName) => {
        return `${varName}.nextBoolean()`;
      });
      code = code.replace(/\b(\w+)\.hasNext\(\)/g, (match, varName) => {
        return `${varName}.hasNext()`;
      });
      code = code.replace(/\b(\w+)\.hasNextInt\(\)/g, (match, varName) => {
        return `${varName}.hasNextInt()`;
      });
      code = code.replace(/\b(\w+)\.close\(\)/g, '');
      return code;
    };
    jsCode = scannerMethodReplace(jsCode);

    // Replace Array creations
    // int[] arr = new int[5]; -> let arr = new Array(5).fill(0);
    jsCode = jsCode.replace(
      /(?:int|double|float|long|short|byte|boolean|char|String)\[\]\s+(\w+)\s*=\s*new\s+(?:int|double|float|long|short|byte|boolean|char|String)\[(.*?)\]\s*;/g,
      "let $1 = new Array($2).fill(0);"
    );
    // int[] arr = {1, 2, 3}; -> let arr = [1, 2, 3];
    jsCode = jsCode.replace(
      /(?:int|double|float|long|short|byte|boolean|char|String)\[\]\s+(\w+)\s*=\s*\{(.*?)\}\s*;/g,
      "let $1 = [$2];"
    );

    // Replace String.valueOf() calls
    jsCode = jsCode.replace(/String\.valueOf\s*\((.*?)\)/g, 'String($1)');
    // Replace Integer.parseInt() calls
    jsCode = jsCode.replace(/Integer\.parseInt\s*\((.*?)\)/g, 'parseInt($1, 10)');
    // Replace Double.parseDouble()
    jsCode = jsCode.replace(/Double\.parseDouble\s*\((.*?)\)/g, 'parseFloat($1)');
    // Replace Math methods
    jsCode = jsCode.replace(/Math\.(abs|ceil|floor|round|sqrt|pow|max|min|log|PI)/g, 'Math.$1');

    // Replace String operations
    jsCode = jsCode.replace(/\.length\(\)/g, '.length');
    // StringBuilder support
    jsCode = jsCode.replace(/new\s+StringBuilder\(\)/g, 'new __StringBuilder()');
    jsCode = jsCode.replace(/new\s+StringBuilder\((.*?)\)/g, 'new __StringBuilder($1)');

    // Replace basic primitive type declarations
    // Format: double price = 10.99; -> let price = 10.99;
    jsCode = jsCode.replace(
      /\b(?:int|double|float|long|short|byte|boolean|char|String|var)\s+(\w+)\s*=\s*(.*?);/g,
      "let $1 = $2;"
    );
    // Format: int x; -> let x;
    jsCode = jsCode.replace(
      /\b(?:int|double|float|long|short|byte|boolean|char|String)\s+(\w+)\s*;/g,
      "let $1;"
    );

    // Transpile loops: for(int i=0;...) -> for(let i=0;...)
    jsCode = jsCode.replace(
      /for\s*\(\s*(?:int|double|float|long|short|byte|boolean|char|String|var)\s+(\w+)/g,
      "for (let $1"
    );

    // Class parsing and Constructor / Method conversion
    const classRegex = /class\s+(\w+)\s*(?:extends\s+\w+)?\s*\{/g;
    let match;
    const classes = [];
    while ((match = classRegex.exec(jsCode)) !== null) {
      classes.push(match[1]);
    }

    // Handle inheritance: class Dog extends Animal -> class Dog extends Animal
    // (already valid JS class syntax — keep it)

    classes.forEach(className => {
      // Find constructor: className(...) { and replace with constructor(...) {
      const constructorRegex = new RegExp(`\\b${className}\\s*\\(([^)]*)\\)\\s*\\{`, 'g');
      jsCode = jsCode.replace(constructorRegex, "constructor($1) {");
    });

    // Replace Java method definitions
    // E.g., void bark() -> bark()
    // E.g., int add(int a, int b) -> add(a, b)
    jsCode = jsCode.replace(
      /\b(?:public|private|protected|static|\s)*(?:void|int|double|float|long|short|byte|char|String|boolean|\w+)\s+(\w+)\s*\((.*?)\)\s*\{/g,
      (match, methodName, args) => {
        if (methodName === "main") {
          return "main(args) {";
        }
        // Clean args type annotations, e.g. "int a, String b" -> "a, b"
        const cleanArgs = args
          .replace(/(?:int|double|float|long|short|byte|boolean|char|String|\w+\[\])\s+(\w+)/g, "$1")
          .trim();
        return `${methodName}(${cleanArgs}) {`;
      }
    );

    // Replace static method invocations that reference the class: ClassName.method() in static context
    // (handled by class instantiation below)

    // 3. Prevent infinite loops — inject counter check
    const loopCheckCode = `
      if (__loopCount++ > 100000) {
        throw new Error("Time Limit Exceeded: Infinite loop detected or execution took too long!");
      }
    `;

    jsCode = jsCode.replace(
      /(\bwhile\s*\(.*?\)\s*\{|\bfor\s*\(.*?\)\s*\{|\bdo\s*\{)/g,
      (match) => `${match} ${loopCheckCode}`
    );

    // 4. Determine main class
    let mainClass = classes[0] || "Main";
    classes.forEach(cls => {
      const classBodyStart = jsCode.indexOf(`class ${cls}`);
      if (classBodyStart !== -1) {
        const nextMain = jsCode.indexOf("main", classBodyStart);
        if (nextMain !== -1 && (classes.length === 1 || nextMain - classBodyStart < 3000)) {
          mainClass = cls;
        }
      }
    });

    // StringBuilder shim
    const stringBuilderShim = `
      class __StringBuilder {
        constructor(init = "") { this._str = String(init); }
        append(val) { this._str += String(val); return this; }
        insert(idx, val) { this._str = this._str.slice(0, idx) + String(val) + this._str.slice(idx); return this; }
        delete(start, end) { this._str = this._str.slice(0, start) + this._str.slice(end); return this; }
        reverse() { this._str = this._str.split('').reverse().join(''); return this; }
        toString() { return this._str; }
        length() { return this._str.length; }
        charAt(i) { return this._str[i]; }
      }
    `;

    // 5. Wrap and execute
    const executionWrapper = `
      let __loopCount = 0;
      ${stringBuilderShim}
      ${jsCode}
      
      // Instantiate and run the main class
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

    // Safe execution sandbox using Function constructor
    const runner = new Function("__console", "__Scanner", executionWrapper);
    runner(consoleMock, ScannerMock);

  } catch (error) {
    // Provide user-friendly error messages
    let errMsg = error.message || String(error);
    // Translate common JS errors to Java-style messages
    if (errMsg.includes("is not defined")) {
      const varName = errMsg.match(/(\w+) is not defined/)?.[1];
      errMsg = `Compilation Error: Variable or method '${varName}' is not defined. Check spelling and scope.`;
    } else if (errMsg.includes("is not a function")) {
      errMsg = `Runtime Error: ${errMsg}. Ensure the method signature is correct.`;
    } else if (errMsg.includes("Cannot read propert")) {
      errMsg = `NullPointerException: Attempted to call a method on a null reference.`;
    }
    stderr.push(errMsg);
  }

  return {
    success: stderr.length === 0,
    stdout: stdout,
    stderr: stderr
  };
}
