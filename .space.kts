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

        shellScript(displayName = "Install dependencies") {
            content = """
                npm i -g pnpm
                pnpm install --frozen-lockfile
            """
        }

        shellScript(displayName = "Run Lint") {
            content = "pnpm lint"
        }

        shellScript(displayName = "Build the project") {
            content = "pnpm build"
        }
    }
}
