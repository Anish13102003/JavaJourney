/**
 * javaWorker.js
 * Web Worker for running Java code off the main thread so the UI never freezes.
 * Receives { type: 'run', code, inputs } or { type: 'test', code, testCases }
 * and posts back results.
 */

function runJavaCode(javaCode, inputs = []) {
  const stdout = [];
  const stderr = [];
  let inputIndex = 0;

  class ScannerMock {
    next() {
      if (inputIndex < inputs.length) return String(inputs[inputIndex++]).trim();
      return "";
    }
    nextLine() { return this.next(); }
    nextInt() { const v = parseInt(this.next(), 10); return isNaN(v) ? 0 : v; }
    nextDouble() { const v = parseFloat(this.next()); return isNaN(v) ? 0.0 : v; }
    nextFloat() { return this.nextDouble(); }
    nextLong() { return this.nextInt(); }
    nextBoolean() { return this.next().toLowerCase() === "true"; }
    hasNext() { return inputIndex < inputs.length; }
    hasNextInt() { return inputIndex < inputs.length; }
    hasNextLine() { return inputIndex < inputs.length; }
    close() {}
  }

  const consoleMock = {
    log: (...args) => { stdout.push(args.map(a => String(a)).join(" ")); },
    print: (...args) => {
      const text = args.map(a => String(a)).join(" ");
      if (stdout.length === 0) stdout.push(text);
      else stdout[stdout.length - 1] += text;
    }
  };

  try {
    if (!javaCode.includes("class")) throw new Error("Compilation Error: No class defined.");
    if (!javaCode.includes("main") || !javaCode.includes("String"))
      throw new Error("Compilation Error: 'public static void main(String[] args)' not found.");

    let jsCode = javaCode;

    // Remove imports
    jsCode = jsCode.replace(/^import\s+.*?;\s*$/gm, '');

    // Remove comments
    jsCode = jsCode.replace(/\/\*[\s\S]*?\*\//g, '');
    jsCode = jsCode.replace(/([^\\:]|^)\/\/.*$/gm, '$1');

    // System.out replacements
    jsCode = jsCode.replace(/System\.out\.println\s*\(([\s\S]*?)\);/g, "__console.log($1);");
    jsCode = jsCode.replace(/System\.out\.print\s*\(([\s\S]*?)\);/g, "__console.print($1);");
    jsCode = jsCode.replace(/System\.out\.printf\s*\(([\s\S]*?)\);/g, "__console.log($1);");

    // Scanner instantiation — any variable name
    jsCode = jsCode.replace(
      /Scanner\s+(\w+)\s*=\s*new\s+Scanner\s*\(\s*System\.in\s*\)\s*;/g,
      (_, v) => `let ${v} = new __Scanner();`
    );

    // Scanner method calls — any variable name
    jsCode = jsCode.replace(/(\w+)\.nextInt\(\)/g, '$1.nextInt()');
    jsCode = jsCode.replace(/(\w+)\.nextDouble\(\)/g, '$1.nextDouble()');
    jsCode = jsCode.replace(/(\w+)\.nextFloat\(\)/g, '$1.nextFloat()');
    jsCode = jsCode.replace(/(\w+)\.nextLong\(\)/g, '$1.nextLong()');
    jsCode = jsCode.replace(/(\w+)\.nextBoolean\(\)/g, '$1.nextBoolean()');
    jsCode = jsCode.replace(/(\w+)\.nextLine\(\)/g, '$1.nextLine()');
    jsCode = jsCode.replace(/(\w+)\.next\(\)/g, '$1.next()');
    jsCode = jsCode.replace(/(\w+)\.hasNext\(\)/g, '$1.hasNext()');
    jsCode = jsCode.replace(/(\w+)\.hasNextInt\(\)/g, '$1.hasNextInt()');
    jsCode = jsCode.replace(/(\w+)\.hasNextLine\(\)/g, '$1.hasNextLine()');
    jsCode = jsCode.replace(/(\w+)\.close\(\)/g, '');

    // Array creation
    jsCode = jsCode.replace(
      /(?:int|double|float|long|short|byte|boolean|char|String)\[\]\s+(\w+)\s*=\s*new\s+(?:\w+)\[(.*?)\]\s*;/g,
      "let $1 = new Array($2).fill(0);"
    );
    jsCode = jsCode.replace(
      /(?:int|double|float|long|short|byte|boolean|char|String)\[\]\s+(\w+)\s*=\s*\{(.*?)\}\s*;/g,
      "let $1 = [$2];"
    );

    // Java utility methods
    jsCode = jsCode.replace(/String\.valueOf\s*\((.*?)\)/g, 'String($1)');
    jsCode = jsCode.replace(/Integer\.parseInt\s*\((.*?)\)/g, 'parseInt($1, 10)');
    jsCode = jsCode.replace(/Integer\.toString\s*\((.*?)\)/g, 'String($1)');
    jsCode = jsCode.replace(/Double\.parseDouble\s*\((.*?)\)/g, 'parseFloat($1)');
    jsCode = jsCode.replace(/Long\.parseLong\s*\((.*?)\)/g, 'parseInt($1, 10)');
    jsCode = jsCode.replace(/Boolean\.parseBoolean\s*\((.*?)\)/g, '($1.toLowerCase()==="true")');
    jsCode = jsCode.replace(/Character\.isDigit\s*\((.*?)\)/g, '/\\d/.test(String($1))');
    jsCode = jsCode.replace(/Character\.isLetter\s*\((.*?)\)/g, '/[a-zA-Z]/.test(String($1))');
    jsCode = jsCode.replace(/Character\.toUpperCase\s*\((.*?)\)/g, 'String($1).toUpperCase()');
    jsCode = jsCode.replace(/Character\.toLowerCase\s*\((.*?)\)/g, 'String($1).toLowerCase()');

    // .length() -> .length for strings/arrays
    jsCode = jsCode.replace(/\.length\(\)/g, '.length');

    // StringBuilder
    jsCode = jsCode.replace(/new\s+StringBuilder\s*\(\)/g, 'new __StringBuilder()');
    jsCode = jsCode.replace(/new\s+StringBuilder\s*\((.*?)\)/g, 'new __StringBuilder($1)');

    // Primitive type declarations  
    jsCode = jsCode.replace(
      /\b(int|double|float|long|short|byte|boolean|char|String|var)\s+(\w+)\s*=\s*(.*?);/g,
      "let $2 = $3;"
    );
    jsCode = jsCode.replace(
      /\b(int|double|float|long|short|byte|boolean|char|String)\s+(\w+)\s*;/g,
      "let $2;"
    );

    // for loop type annotations
    jsCode = jsCode.replace(
      /for\s*\(\s*(int|double|float|long|char|String)\s+(\w+)/g,
      "for (let $2"
    );

    // Class detection
    const classRegex = /class\s+(\w+)(?:\s+extends\s+\w+)?\s*\{/g;
    const classes = [];
    let m;
    while ((m = classRegex.exec(jsCode)) !== null) classes.push(m[1]);

    // Constructor replacement
    classes.forEach(name => {
      const re = new RegExp(`\\b${name}\\s*\\(([^)]*)\\)\\s*\\{`, 'g');
      jsCode = jsCode.replace(re, "constructor($1) {");
    });

    // Method declarations
    jsCode = jsCode.replace(
      /\b(?:public|private|protected|static|\s)*(?:void|int|double|float|long|short|byte|char|String|boolean|\w+)\s+(\w+)\s*\((.*?)\)\s*\{/g,
      (match, methodName, args) => {
        if (methodName === "main") return "main(args) {";
        const cleanArgs = args
          .replace(/\b(?:int|double|float|long|short|byte|boolean|char|String|\w+\[\])\s+(\w+)/g, "$1")
          .trim();
        return `${methodName}(${cleanArgs}) {`;
      }
    );

    // Infinite loop protection
    const guard = `if(++__lc>200000)throw new Error("Time Limit Exceeded: Possible infinite loop.");`;
    jsCode = jsCode.replace(/(\bwhile\s*\([^)]*\)\s*\{|\bfor\s*\([^{]*\)\s*\{|\bdo\s*\{)/g,
      match => `${match}${guard}`
    );

    // Determine main class
    let mainClass = classes[0] || "Main";
    classes.forEach(cls => {
      if (jsCode.indexOf(`class ${cls}`) !== -1) {
        const pos = jsCode.indexOf(`class ${cls}`);
        const mainPos = jsCode.indexOf("main", pos);
        if (mainPos !== -1 && mainPos - pos < 5000) mainClass = cls;
      }
    });

    const sbShim = `
      class __StringBuilder {
        constructor(s=""){this._s=String(s);}
        append(v){this._s+=String(v);return this;}
        insert(i,v){this._s=this._s.slice(0,i)+String(v)+this._s.slice(i);return this;}
        delete(s,e){this._s=this._s.slice(0,s)+this._s.slice(e);return this;}
        reverse(){this._s=this._s.split('').reverse().join('');return this;}
        toString(){return this._s;}
        length(){return this._s.length;}
        charAt(i){return this._s[i];}
        setCharAt(i,c){this._s=this._s.slice(0,i)+c+this._s.slice(i+1);return this;}
        deleteCharAt(i){return this.delete(i,i+1);}
      }
    `;

    const wrapper = `
      "use strict";
      let __lc=0;
      ${sbShim}
      ${jsCode}
      const __inst = new ${mainClass}();
      if(typeof __inst.main==='function') __inst.main([]);
      else if(typeof ${mainClass}.main==='function') ${mainClass}.main([]);
      else throw new Error("main method not found in ${mainClass}");
    `;

    const fn = new Function("__console", "__Scanner", wrapper);
    fn(consoleMock, ScannerMock);

  } catch (err) {
    let msg = err.message || String(err);
    if (msg.includes("is not defined")) {
      const varName = (msg.match(/(\w+) is not defined/) || [])[1];
      msg = `Compilation Error: '${varName}' is not defined. Check variable names and scope.`;
    } else if (msg.includes("is not a function")) {
      msg = `Runtime Error: ${msg}`;
    } else if (msg.includes("Cannot read prop")) {
      msg = `NullPointerException: Called a method on a null reference.`;
    }
    stderr.push(msg);
  }

  return { success: stderr.length === 0, stdout, stderr };
}

// ── Worker message handler ──
self.onmessage = function (e) {
  const { type, code, inputs, testCases } = e.data;

  if (type === 'run') {
    const result = runJavaCode(code, inputs || []);
    self.postMessage({ type: 'run_result', result });
  }

  if (type === 'test') {
    const results = [];
    let allPassed = true;

    (testCases || []).forEach(tc => {
      const result = runJavaCode(code, tc.inputs || []);
      const cleanStdout = result.stdout.map(l => l.trim()).filter(Boolean);
      const cleanExpected = tc.expectedStdout.map(l => l.trim()).filter(Boolean);
      const passed = result.success &&
        cleanStdout.length === cleanExpected.length &&
        cleanStdout.every((v, i) => v === cleanExpected[i]);

      if (!passed) allPassed = false;
      results.push({
        passed,
        description: tc.description,
        got: cleanStdout.join('\n'),
        expected: cleanExpected.join('\n'),
        errors: result.stderr.join('\n')
      });
    });

    self.postMessage({ type: 'test_result', results, allPassed });
  }
};
