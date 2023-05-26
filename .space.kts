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

        shellScript(displayName = "Install, lint and build") {
            content = """
                echo ' '
                echo ' '
          	    echo ------------------------
          	    echo Install pnpm globally
          	    echo ------------------------
           	    npm i -g pnpm

           	    echo ' '
           	    echo ' '
           	    echo ------------------------
                echo Install npm dependencies
                echo ------------------------
                pnpm install --frozen-lockfile

                echo ' '
                echo ' '
                echo ------------------------
                echo Run prettier
                echo ------------------------
                pnpm format:check

                echo ' '
                echo ' '
                echo ------------------------
                echo Run lint
                echo ------------------------
                pnpm lint:check

                echo ' '
                echo ' '
                echo ------------------------
                echo Build the project
                echo ------------------------
                pnpm build
            """
        }
    }
}
