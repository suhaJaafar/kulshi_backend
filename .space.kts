/**
* JetBrains Space Automation
* This Kotlin-script file lets you automate build activities
* For more info, see https://www.jetbrains.com/help/space/automation.html
*/

job("Build check") {
    container(displayName = "Lint and build", image = "node:18-alpine")

    startOn {
      gitPush {
        enabled = true
      }
      
      anyBranchMatching {
        +"main"
      }
    }

    shellScript {
        interpreter = "/bin/sh"
        content = """
        	echo Install pnpm globaly
         	npm i -g pnpm
            echo Install npm dependencies...
            pnpm ci
            echo Run lint...
            pnpm lint
            echo Build the project...
            pnpm build
        """
    }
}
