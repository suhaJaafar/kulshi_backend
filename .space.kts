/**
* JetBrains Space Automation
* For more info, see https://www.jetbrains.com/help/space/automation.html
*/

job("Build check") {
    startOn {
        gitPush {
            anyBranch()
        }
    }

    container(displayName = "Lint and build", image = "node:18-alpine") {
        /**
        cache {
            storeKey = "npm-{{ hashFiles('package.json') }}"

            restoreKeys {
                +"npm-master"
            }

            localPath = "node_modules"
        }
        */

        shellScript {
            interpreter = "/bin/sh"
            content = """
          	    echo Install pnpm globaly
           	    npm i -g pnpm
                echo Install npm dependencies...
                pnpm install --frozen-lockfile
                echo Run lint...
                pnpm lint
                echo Build the project...
                pnpm build
            """
        }
    }
}
