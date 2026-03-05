# SSTI (Server Side Templating Injection) Attack

- Note Handlebars in general is safer than [Pug](https://github.com/0xdbe-appsec/ssti-express-pug).
  - E.g. this would work in Pug but not in Handlebars:
    ```
    http://localhost:3000/safe?name=name=%3Cscript%3Ealert%281%29%3C%2Fscript%3E
    ```

> [!CAUTION]
>
> Also if you enable your client to update and modify the HTML template itself then they can just update the content and add a `script` tag. So SSTI is a thing when your client might feel in the variables and there Handlebars work better.
>
> But this does not mean we are entirely safe:
>
> ```bash
> curl -s -X POST http://localhost:3000/render-unsafe \
>   -H 'Content-Type: application/json' \
>   -d '{"template":"<p>Leaked key: {{secrets.apiKey}}</p>"}'
> 
> ```
> 
> This will print
> 
> ```
> <p>Leaked key: sk_live_EXAMPLE_123</p>% 
> ```
